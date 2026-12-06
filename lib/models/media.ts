export type MediaKind = "anime" | "anime-movie" | "movie" | "tv";
export type MediaSource = "anilist" | "tmdb";

export interface MediaTitle {
  en?: string | null;
  jp?: string | null;
  romaji?: string | null;
  native?: string | null;
}

export interface NextAiring {
  episode: number;
  airingAt: number; // unix seconds
}

export interface Media {
  kind: MediaKind;
  source: MediaSource;
  id: string;
  idMal?: string | null;
  tmdbId?: string | null;
  slug: string;
  title: MediaTitle;
  description?: string | null;
  poster?: string | null;
  banner?: string | null;
  format?: string | null; // TV | MOVIE | OVA | ONA | SPECIAL | ...
  status?: string | null; // RELEASING | FINISHED | NOT_YET_RELEASED | CANCELLED | HIATUS
  year?: number | null;
  season?: string | null; // WINTER | SPRING | SUMMER | FALL
  episodes?: number | null;
  durationMin?: number | null;
  genres: string[];
  isAdult?: boolean;
  score?: number | null; // normalized 0-10
  popularity?: number | null;
  subCount?: number | null;
  dubCount?: number | null;
  nextAiring?: NextAiring | null;
  seasonsCount?: number | null;
  studios?: string[];
  originalLanguage?: string | null;
}

export interface Episode {
  number: number;
  season?: number;
  title?: string | null;
  thumbnail?: string | null;
  description?: string | null;
  airDate?: string | null;
  durationSec?: number | null;
  // sub/dub availability if known
  hasSub?: boolean | null;
  hasDub?: boolean | null;
  isFiller?: boolean | null;
}

export interface MediaDetails extends Media {
  synonyms?: string[];
  studios?: string[];
  sourceMaterial?: string | null; // original source, e.g. "Manga", "Light novel"
  relations?: Media[];
  episodesList?: Episode[];
  // TV (tmdb) seasons
  seasons?: { number: number; name?: string; episodeCount: number; poster?: string | null; airDate?: string | null }[];
}

// ---- helpers ----

export function slugify(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "title";
}

export function makeSlug(title: string, id: string | number): string {
  return `${slugify(title)}-${id}`;
}

export function displayTitle(m: Media, pref: "en" | "jp" = "en"): string {
  if (pref === "jp") return m.title.jp || m.title.native || m.title.romaji || m.title.en || "Untitled";
  return m.title.en || m.title.romaji || m.title.jp || m.title.native || "Untitled";
}

export function kindLabel(kind: MediaKind, format?: string | null): string {
  if (kind === "movie") return "Movie";
  if (kind === "tv") return "Series";
  if (kind === "anime-movie") return "Anime Movie";
  const f = (format || "").toUpperCase();
  if (f === "MOVIE") return "Anime Movie";
  if (f === "OVA") return "OVA";
  if (f === "ONA") return "ONA";
  if (f === "SPECIAL") return "Special";
  if (f === "MUSIC") return "Music";
  return "Anime";
}

/** Route path for a title. */
export function mediaHref(m: Media): string {
  switch (m.kind) {
    case "movie":
      return `/movie/${m.slug}`;
    case "tv":
      return `/series/${m.slug}`;
    case "anime-movie":
      return `/anime-movie/${m.slug}`;
    default:
      return `/anime/${m.slug}`;
  }
}

/** Watch-page path. */
export function watchHref(m: Media, episode = 1, season?: number): string {
  const base = mediaHref(m);
  const kind = m.kind;
  if (kind === "movie" || kind === "anime-movie") return `${base}/watch`;
  if (kind === "tv") return `${base}/watch?season=${season ?? 1}&episode=${episode}`;
  return `${base}/watch?episode=${episode}`;
}

/** Where streaming comes from. */
export function streamIds(m: Media): { anilistId?: string; malId?: string; tmdbId?: string } {
  if (m.source === "anilist") return { anilistId: m.id, malId: m.idMal ?? undefined };
  return { tmdbId: m.tmdbId ?? m.id };
}
