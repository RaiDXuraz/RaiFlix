import { ANILIST_API_URL } from "@/lib/config";
import { makeSlug, type Media, type MediaDetails, type Episode } from "@/lib/models/media";

// ---------- GraphQL client ----------

const MEDIA_FIELDS = `
  id
  idMal
  type
  format
  status
  seasonYear
  season
  episodes
  duration
  genres
  isAdult
  averageScore
  popularity
  description(asHtml: false)
  title { romaji english native }
  synonyms
  coverImage { large extraLarge }
  bannerImage
  startDate { year month day }
  studios(isMain: true) { nodes { name } }
  source
  nextAiringEpisode { episode airingAt }
`;

export async function anilistQuery<T>(query: string, variables: Record<string, unknown> = {}, revalidate = 300): Promise<T | null> {
  try {
    const res = await fetch(ANILIST_API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables }),
      next: { revalidate },
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json.errors && !json.data) return null;
    return (json.data as T) ?? null;
  } catch {
    return null;
  }
}

// ---------- mapping ----------

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapAnime(m: any): Media {
  const title = m.title || {};
  const display = title.english || title.romaji || title.native || "Untitled";
  const format = (m.format || "TV").toUpperCase();
  const kind = format === "MOVIE" ? "anime-movie" : "anime";
  return {
    kind,
    source: "anilist",
    id: String(m.id),
    idMal: m.idMal != null ? String(m.idMal) : null,
    slug: makeSlug(display, m.id),
    title: { en: title.english ?? null, jp: title.native ?? null, romaji: title.romaji ?? null, native: title.native ?? null },
    description: stripHtml(m.description),
    poster: m.coverImage?.extraLarge || m.coverImage?.large || null,
    banner: m.bannerImage || null,
    format,
    status: m.status || null,
    year: m.seasonYear ?? m.startDate?.year ?? null,
    season: m.season || null,
    episodes: m.episodes ?? null,
    durationMin: m.duration ?? null,
    genres: Array.isArray(m.genres) ? m.genres : [],
    isAdult: Boolean(m.isAdult),
    score: typeof m.averageScore === "number" ? m.averageScore / 10 : null,
    popularity: typeof m.popularity === "number" ? m.popularity : null,
    subCount: m.episodes ?? null,
    nextAiring: m.nextAiringEpisode ? { episode: m.nextAiringEpisode.episode, airingAt: m.nextAiringEpisode.airingAt } : null,
    studios: (m.studios?.nodes || []).map((s: any) => s.name).filter(Boolean),
  };
}

function isAdultAnime(m: Media): boolean {
  return Boolean(m.isAdult) || m.genres.some((g) => g.toLowerCase() === "hentai");
}

function stripHtml(s?: string | null): string | null {
  if (!s) return null;
  return s.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#039;/g, "'").replace(/\n{3,}/g, "\n\n").trim();
}
/* eslint-enable @typescript-eslint/no-explicit-any */

// ---------- list queries ----------

interface PageMedia { Page: { media: unknown[] } | null }

async function pageMedia(args: string, variables: Record<string, unknown>, revalidate = 300): Promise<Media[]> {
  const data = await anilistQuery<PageMedia>(
    `query ($page: Int, $perPage: Int) { Page(page: $page, perPage: $perPage) { media(${args}) { ${MEDIA_FIELDS} } } }`,
    variables,
    revalidate,
  );
  return (data?.Page?.media || [])
    .map(mapAnime)
    .filter((m) => !isAdultAnime(m) && m.status !== "NOT_YET_RELEASED");
}

export const getTrendingAnime = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, sort: TRENDING_DESC`, { perPage, page });

export const getPopularAnime = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, sort: POPULARITY_DESC`, { perPage, page });

export const getMostFavoriteAnime = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, sort: FAVOURITES_DESC`, { perPage, page });

export const getTopRatedAnime = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, sort: SCORE_DESC`, { perPage, page });

export const getNewEpisodes = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, sort: UPDATED_AT_DESC, status: RELEASING`, { perPage, page });

export const getTopAiring = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, sort: TRENDING_DESC, status: RELEASING`, { perPage, page });

export const getCompletedAnime = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, sort: POPULARITY_DESC, status: FINISHED`, { perPage, page });

export const getUpcomingAnime = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, sort: POPULARITY_DESC, status: NOT_YET_RELEASED`, { perPage, page });

export const getAnimeMovies = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, format: MOVIE, sort: POPULARITY_DESC`, { perPage, page });

export const getRecentlyAddedAnime = (perPage = 12, page = 1) =>
  pageMedia(`type: ANIME, sort: ID_DESC`, { perPage, page });

export async function getAnimeByGenre(genre: string, perPage = 24, page = 1): Promise<Media[]> {
  const data = await anilistQuery<PageMedia>(
    `query ($page: Int, $perPage: Int, $genre: String) { Page(page: $page, perPage: $perPage) { media(type: ANIME, genre: $genre, sort: POPULARITY_DESC) { ${MEDIA_FIELDS} } } }`,
    { genre, perPage, page },
  );
  return (data?.Page?.media || [])
    .map(mapAnime)
    .filter((m) => !isAdultAnime(m) && m.status !== "NOT_YET_RELEASED");
}

export async function searchAnime(query: string, perPage = 24, page = 1): Promise<Media[]> {
  const data = await anilistQuery<PageMedia>(
    `query ($search: String, $page: Int, $perPage: Int) { Page(page: $page, perPage: $perPage) { media(type: ANIME, search: $search, sort: SEARCH_MATCH) { ${MEDIA_FIELDS} } } }`,
    { search: query, perPage, page },
    60,
  );
  return (data?.Page?.media || [])
    .map(mapAnime)
    .filter((m) => !isAdultAnime(m) && m.status !== "NOT_YET_RELEASED");
}

export async function getAnimeGenres(): Promise<string[]> {
  const data = await anilistQuery<{ GenreCollection: string[] }>(`query { GenreCollection }`, {}, 3600);
  return data?.GenreCollection || [];
}

export interface ScheduleEntry { media: Media; episode: number; airingAt: number; }

export async function getAiringSchedule(fromUnix: number, toUnix: number, perPage = 50): Promise<ScheduleEntry[]> {
  const data = await anilistQuery<{ Page: { airingSchedules: { episode: number; airingAt: number; media: unknown }[] } }>(
    `query ($from: Int, $to: Int, $perPage: Int) {
       Page(perPage: $perPage) { airingSchedules(airingAt_greater: $from, airingAt_lesser: $to, sort: TIME) { episode airingAt media { ${MEDIA_FIELDS} } } }
     }`,
    { from: fromUnix, to: toUnix, perPage },
    120,
  );
  return (data?.Page?.airingSchedules || [])
    .map((s) => ({ media: mapAnime(s.media), episode: s.episode, airingAt: s.airingAt }))
    .filter((s) => !isAdultAnime(s.media));
}

// ---------- single title ----------

export async function getAnimeById(id: string): Promise<MediaDetails | null> {
  const data = await anilistQuery<{ Media: any }>( // eslint-disable-line @typescript-eslint/no-explicit-any
    `query ($id: Int) { Media(id: $id, type: ANIME) { ${MEDIA_FIELDS} synonyms source
      relations { edges { relationType node { ${MEDIA_FIELDS} } } }
      streamingEpisodes { title thumbnail }
    } }`,
    { id: Number(id) },
  );
  const m = data?.Media;
  if (!m) return null;
  const base = mapAnime(m);
  const episodesList: Episode[] = [];
  // One Piece etc. have no fixed total (`episodes` null); fall back to nextAiring / streamingEpisodes count
  const streaming = m.streamingEpisodes || [];
  const total = m.status === "NOT_YET_RELEASED" ? 0
    : m.nextAiringEpisode ? Math.max(0, m.nextAiringEpisode.episode - 1)
    : m.status === "FINISHED" ? (m.episodes ?? streaming.length)
    : streaming.length;
  for (let i = 1; i <= total; i++) {
    const stream = streaming.find((e: { title?: string }, idx: number) => idx === i - 1); // eslint-disable-line @typescript-eslint/no-explicit-any
    episodesList.push({ number: i, title: stream?.title || null, thumbnail: (stream as { thumbnail?: string } | undefined)?.thumbnail || null });
  }
  return {
    ...base,
    synonyms: m.synonyms || [],
    sourceMaterial: m.source || null,
    relations: (m.relations?.edges || []).map((e: { node: unknown }) => mapAnime(e.node)).filter((x: Media) => x.id !== base.id && !isAdultAnime(x)),
    episodesList,
  };
}

export async function getRandomAnime(): Promise<Media | null> {
  // pick a random page from a popular slice
  const page = 1 + Math.floor(Math.random() * 20);
  const list = await getPopularAnime(20, page);
  if (!list.length) return null;
  return list[Math.floor(Math.random() * list.length)];
}
