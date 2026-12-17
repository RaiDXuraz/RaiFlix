import { TMDB_API_KEY, TMDB_BASE_URL, TMDB_IMAGE_BASE, TMDB_READ_ACCESS_TOKEN, hasTmdb } from "@/lib/config";
import { makeSlug, type Media, type MediaDetails, type Episode } from "@/lib/models/media";

// ---------- client ----------

export function tmdbImage(path?: string | null, size = "w500"): string | null {
  if (!path) return null;
  return `${TMDB_IMAGE_BASE}/${size}${path}`;
}

export async function tmdbFetch<T>(path: string, params: Record<string, string | number | undefined> = {}, revalidate = 300): Promise<T | null> {
  if (!hasTmdb) return null;
  try {
    const url = new URL(`${TMDB_BASE_URL}${path}`);
    for (const [k, v] of Object.entries(params)) if (v !== undefined) url.searchParams.set(k, String(v));
    const headers: Record<string, string> = { Accept: "application/json" };
    if (TMDB_READ_ACCESS_TOKEN) headers.Authorization = `Bearer ${TMDB_READ_ACCESS_TOKEN}`;
    else if (TMDB_API_KEY) url.searchParams.set("api_key", TMDB_API_KEY);

    const res = await fetch(url.toString(), { headers, next: { revalidate } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ---------- mapping ----------

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapMovie(m: any): Media {
  const title = m.title || m.name || "Untitled";
  const id = String(m.id);
  const date = m.release_date || "";
  return {
    kind: "movie",
    source: "tmdb",
    id,
    tmdbId: id,
    slug: makeSlug(title, id),
    title: { en: title, jp: m.original_title || null },
    description: m.overview || null,
    poster: tmdbImage(m.poster_path, "w500"),
    banner: tmdbImage(m.backdrop_path, "w1280"),
    format: "MOVIE",
    status: null,
    year: date ? Number(date.slice(0, 4)) || null : null,
    episodes: 1,
    genres: (m.genres || []).map((g: any) => g.name).filter(Boolean) || m.genre_ids?.map(String) || [],
    score: typeof m.vote_average === "number" && m.vote_count > 0 ? m.vote_average : null,
    popularity: m.vote_count ?? null,
    originalLanguage: m.original_language ?? null,
  };
}

function mapTV(m: any): Media {
  const title = m.name || m.original_name || "Untitled";
  const id = String(m.id);
  const date = m.first_air_date || "";
  return {
    kind: "tv",
    source: "tmdb",
    id,
    tmdbId: id,
    slug: makeSlug(title, id),
    title: { en: title, jp: m.original_name || null },
    description: m.overview || null,
    poster: tmdbImage(m.poster_path, "w500"),
    banner: tmdbImage(m.backdrop_path, "w1280"),
    format: "TV",
    status: m.status || null,
    year: date ? Number(date.slice(0, 4)) || null : null,
    episodes: m.number_of_episodes ?? null,
    genres: (m.genres || []).map((g: any) => g.name).filter(Boolean) || m.genre_ids?.map(String) || [],
    score: typeof m.vote_average === "number" && m.vote_count > 0 ? m.vote_average : null,
    popularity: m.vote_count ?? null,
    seasonsCount: m.number_of_seasons ?? null,
    originalLanguage: m.original_language ?? null,
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

interface TmdbList { results?: unknown[] }

function hasReleased(value: unknown): boolean {
  const m = value as { release_date?: string; first_air_date?: string };
  const date = m.release_date || m.first_air_date;
  return Boolean(date && date <= new Date().toISOString().slice(0, 10));
}

async function listMovies(path: string, params: Record<string, string | number | undefined>, revalidate?: number): Promise<Media[]> {
  const data = await tmdbFetch<TmdbList>(path, params, revalidate);
  return (data?.results || []).filter(hasReleased).map(mapMovie);
}

async function listTV(path: string, params: Record<string, string | number | undefined>, revalidate?: number): Promise<Media[]> {
  const data = await tmdbFetch<TmdbList>(path, params, revalidate);
  return (data?.results || []).filter(hasReleased).map(mapTV);
}

// ---------- movies ----------

export const getTrendingMovies = (period: "day" | "week" = "week", page = 1) => listMovies(`/trending/movie/${period}`, { page });
export const getPopularMovies = (page = 1) => listMovies(`/movie/popular`, { page });
export const getTopRatedMovies = (page = 1) => listMovies(`/movie/top_rated`, { page });
export const getNowPlayingMovies = (page = 1) => listMovies(`/movie/now_playing`, { page });
export const getUpcomingMovies = (page = 1) => listMovies(`/movie/upcoming`, { page });
export const discoverMovies = (params: Record<string, string | number | undefined> = {}, page = 1) => listMovies(`/discover/movie`, { ...params, page });

// ---------- tv ----------

export const getTrendingTV = (period: "day" | "week" = "week", page = 1) => listTV(`/trending/tv/${period}`, { page });
export const getPopularTV = (page = 1) => listTV(`/tv/popular`, { page });
export const getTopRatedTV = (page = 1) => listTV(`/tv/top_rated`, { page });
export const getOnTheAirTV = (page = 1) => listTV(`/tv/on_the_air`, { page });
export const getAiringTodayTV = (page = 1) => listTV(`/tv/airing_today`, { page });
export const discoverTV = (params: Record<string, string | number | undefined> = {}, page = 1) => listTV(`/discover/tv`, { ...params, page });

// ---------- genres ----------

export async function getMovieGenres(): Promise<{ id: number; name: string }[]> {
  const data = await tmdbFetch<{ genres: { id: number; name: string }[] }>(`/genre/movie/list`, {}, 3600);
  return data?.genres || [];
}

export async function getTVGenres(): Promise<{ id: number; name: string }[]> {
  const data = await tmdbFetch<{ genres: { id: number; name: string }[] }>(`/genre/tv/list`, {}, 3600);
  return data?.genres || [];
}

// ---------- related ----------

export async function getSimilarMovies(id: string, page = 1): Promise<Media[]> {
  return listMovies(`/movie/${id}/similar`, { page });
}

export async function getRecommendedMovies(id: string, page = 1): Promise<Media[]> {
  return listMovies(`/movie/${id}/recommendations`, { page });
}

export async function getSimilarTV(id: string, page = 1): Promise<Media[]> {
  return listTV(`/tv/${id}/similar`, { page });
}

export async function getRecommendedTV(id: string, page = 1): Promise<Media[]> {
  return listTV(`/tv/${id}/recommendations`, { page });
}

// ---------- search ----------

export async function searchTmdb(query: string, page = 1): Promise<Media[]> {
  const data = await tmdbFetch<TmdbList>(`/search/multi`, { query, page, include_adult: "false" }, 60);
  const out: Media[] = [];
  for (const r of data?.results || []) {
    if (!hasReleased(r)) continue;
    const anyR = r as { media_type?: string };
    if (anyR.media_type === "movie") out.push(mapMovie(r));
    else if (anyR.media_type === "tv") out.push(mapTV(r));
  }
  return out;
}

// ---------- single title ----------

export async function getMovie(id: string): Promise<MediaDetails | null> {
  const m = await tmdbFetch<Record<string, unknown>>(`/movie/${id}`, {}, 300);
  if (!m) return null;
  const base = mapMovie(m);
  const runtime = (m as { runtime?: number }).runtime;
  const genres = ((m as { genres?: { name: string }[] }).genres || []).map((g) => g.name);
  return { ...base, genres, durationMin: runtime ?? null, episodes: 1 };
}

export async function getTV(id: string): Promise<MediaDetails | null> {
  const m = await tmdbFetch<Record<string, unknown>>(`/tv/${id}`, {}, 300);
  if (!m) return null;
  const base = mapTV(m);
  const genres = ((m as { genres?: { name: string }[] }).genres || []).map((g) => g.name);
  const seasons = ((m as { seasons?: { season_number: number; name?: string; episode_count: number; poster_path?: string; air_date?: string }[] }).seasons || [])
    .filter((s) => s.season_number > 0)
    .map((s) => ({ number: s.season_number, name: s.name, episodeCount: s.episode_count, poster: tmdbImage(s.poster_path, "w185"), airDate: s.air_date || null }));
  return { ...base, genres, seasons };
}

export async function getTVSeason(id: string, season: number): Promise<Episode[]> {
  const data = await tmdbFetch<{ episodes?: { episode_number: number; name?: string; still_path?: string; overview?: string; air_date?: string; runtime?: number }[] }>(`/tv/${id}/season/${season}`, {}, 300);
  return (data?.episodes || []).map((e) => ({
    number: e.episode_number,
    season,
    title: e.name || null,
    thumbnail: tmdbImage(e.still_path, "w300"),
    description: e.overview || null,
    airDate: e.air_date || null,
    durationSec: e.runtime ? e.runtime * 60 : null,
  }));
}
