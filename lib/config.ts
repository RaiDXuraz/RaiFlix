export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "RaiFlix";
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const ANIFLOW_BASE_URL = (
  process.env.ANIFLOW_BASE_URL || "https://api.aniflow.cc"
).replace(/\/+$/, "");
export const ANILIST_API_URL =
  process.env.ANILIST_API_URL || "https://graphql.anilist.co";

export const TMDB_API_KEY = process.env.TMDB_API_KEY || "";
export const TMDB_READ_ACCESS_TOKEN = process.env.TMDB_READ_ACCESS_TOKEN || "";
export const TMDB_BASE_URL = "https://api.themoviedb.org/3";
export const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export const hasTmdb = Boolean(TMDB_API_KEY || TMDB_READ_ACCESS_TOKEN);

/** Prefix an Aniflow-relative URL (e.g. `/api/proxy/m3u8?...`) with the Aniflow origin. */
export function aniflowUrl(pathOrUrl: string): string {
  if (!pathOrUrl) return pathOrUrl;
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${ANIFLOW_BASE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}
