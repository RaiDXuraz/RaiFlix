import { ANIFLOW_BASE_URL, aniflowUrl } from "@/lib/config";

// ---------- types (match Aniflow JSON shapes; extra fields are tolerated) ----------

export interface AniflowAudioTrack {
  id: string;
  name?: string;
  label?: string;
  lang?: string;
  countryCode?: string;
  flag?: string;
  default?: boolean;
}

export interface AniflowSubtitle {
  id: string;
  language?: string;
  label?: string;
  countryCode?: string;
  flag?: string;
  url: string; // Aniflow-relative proxied WebVTT
  direct_url?: string;
  default?: boolean;
}

export interface AniflowSource {
  id: string;
  server?: string;
  name?: string;
  serverName?: string;
  type?: string;
  isHls?: boolean;
  isHevc?: boolean;
  quality?: string;
  audio?: string;
  audioTracks?: AniflowAudioTrack[];
  subtitles?: AniflowSubtitle[];
  subtitlesCount?: number;
  videoUrl?: string;
  m3u8?: string;
  url?: string;
}

export interface AniflowPlay {
  success: boolean;
  kind?: string;
  // identity
  title?: string;
  anilistId?: number;
  malId?: number;
  tmdb_id?: number;
  episode?: number;
  season?: number;
  year?: string;
  // media
  poster?: string;
  backdrop?: string;
  overview?: string;
  runtime?: number;
  quality?: string;
  // audio
  audio?: string;
  audioCode?: string;
  hasDub?: boolean;
  audio_fallback?: boolean;
  // stream
  server?: string;
  serverName?: string;
  serverId?: string;
  streamUrl?: string;
  url?: string;
  m3u8?: string;
  fullM3u8?: string;
  m3u8Endpoint?: string;
  fullM3u8Endpoint?: string;
  videoUrl?: string;
  // tracks
  audioTracks?: AniflowAudioTrack[];
  subtitles?: AniflowSubtitle[];
  sources?: AniflowSource[];
  allServers?: AniflowSource[];
  // anime extras
  intro?: { start: number; end: number } | null;
  outro?: { start: number; end: number } | null;
  chapters?: unknown[];
  refDuration?: number;
}

// ---------- URL builders ----------

const audioParam = (audio?: string) => (audio ? `audio="${encodeURIComponent(audio)}"` : "");

export function embedAnimeUrl(opts: { idSource?: "ani" | "mal"; id: string; episode?: number; audio?: string; server?: string; startAt?: number; autoskipIntro?: boolean; autoskipOutro?: boolean }): string {
  const { idSource = "ani", id, episode = 1, audio, server, startAt, autoskipIntro, autoskipOutro } = opts;
  const q = new URLSearchParams();
  if (server) q.set("server", server);
  if (startAt != null) q.set("startAt", String(startAt));
  if (autoskipIntro != null) q.set("autoskipIntro", autoskipIntro ? "1" : "0");
  if (autoskipOutro != null) q.set("autoskipOutro", autoskipOutro ? "1" : "0");
  const path = `/embed/anime/${idSource}/${id}/${episode}/${audioParam(audio)}`.replace(/\/$/, "");
  const qs = q.toString();
  return `${ANIFLOW_BASE_URL}${path}${qs ? `?${qs}` : ""}`;
}

export function embedMovieUrl(opts: { tmdbId: string; audio?: string; server?: string; startAt?: number }): string {
  const q = new URLSearchParams();
  if (opts.server) q.set("server", opts.server);
  if (opts.startAt != null) q.set("startAt", String(opts.startAt));
  const qs = q.toString();
  return `${ANIFLOW_BASE_URL}/embed/movie/${opts.tmdbId}/${audioParam(opts.audio)}`.replace(/\/$/, "") + (qs ? `?${qs}` : "");
}

export function embedTVUrl(opts: { tmdbId: string; season?: number; episode?: number; audio?: string; server?: string; startAt?: number }): string {
  const { tmdbId, season = 1, episode = 1, audio, server, startAt } = opts;
  const q = new URLSearchParams();
  if (server) q.set("server", server);
  if (startAt != null) q.set("startAt", String(startAt));
  const qs = q.toString();
  return `${ANIFLOW_BASE_URL}/embed/tv/${tmdbId}/${season}/${episode}/${audioParam(audio)}`.replace(/\/$/, "") + (qs ? `?${qs}` : "");
}

/** Direct proxied HLS playlist URL. */
export function meu8AnimeUrl(opts: { idSource?: "ani" | "mal"; id: string; episode?: number; audio?: string; server?: string }): string {
  const { idSource = "ani", id, episode = 1, audio, server } = opts;
  const q = server ? `?server=${encodeURIComponent(server)}` : "";
  return `${ANIFLOW_BASE_URL}/meu8/anime/${idSource}/${id}/${episode}/${audioParam(audio)}`.replace(/\/$/, "") + q;
}
export function meu8MovieUrl(opts: { tmdbId: string; audio?: string; server?: string }): string {
  const q = opts.server ? `?server=${encodeURIComponent(opts.server)}` : "";
  return `${ANIFLOW_BASE_URL}/meu8/movie/${opts.tmdbId}/${audioParam(opts.audio)}`.replace(/\/$/, "") + q;
}
export function meu8TVUrl(opts: { tmdbId: string; season?: number; episode?: number; audio?: string; server?: string }): string {
  const { tmdbId, season = 1, episode = 1, audio, server } = opts;
  const q = server ? `?server=${encodeURIComponent(server)}` : "";
  return `${ANIFLOW_BASE_URL}/meu8/tv/${tmdbId}/${season}/${episode}/${audioParam(audio)}`.replace(/\/$/, "") + q;
}

/** Download URL. */
export function downloadUrl(kind: "anime" | "movie" | "tv", ids: { idSource?: "ani" | "mal"; id: string; season?: number; episode?: number; tmdbId?: string }, opts: { audio?: string; quality?: 1080 | 720 | 480; server?: string } = {}): string {
  const q = new URLSearchParams();
  if (opts.audio) q.set("audio", opts.audio); // note: download API uses plain ?audio= form in path form; keep query too
  if (opts.quality) q.set("quality", String(opts.quality));
  if (opts.server) q.set("server", opts.server);
  const qs = q.toString();
  if (kind === "anime") {
    const { idSource = "ani", id, episode = 1 } = ids;
    return `${ANIFLOW_BASE_URL}/api/download/anime/${idSource}/${id}/${episode}/${audioParam(opts.audio)}`.replace(/\/$/, "") + (qs ? `?${qs}` : "");
  }
  if (kind === "movie") {
    return `${ANIFLOW_BASE_URL}/api/download/movie/${ids.tmdbId ?? ids.id}/${audioParam(opts.audio)}`.replace(/\/$/, "") + (qs ? `?${qs}` : "");
  }
  const { tmdbId, season = 1, episode = 1 } = ids;
  return `${ANIFLOW_BASE_URL}/api/download/tv/${tmdbId ?? ids.id}/${season}/${episode}/${audioParam(opts.audio)}`.replace(/\/$/, "") + (qs ? `?${qs}` : "");
}

// ---------- JSON play APIs ----------

async function getPlay(url: string): Promise<AniflowPlay | null> {
  try {
    const res = await fetch(url, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const json = (await res.json()) as AniflowPlay;
    return json?.success ? normalizePlay(json) : null;
  } catch {
    return null;
  }
}

function normalizePlay(p: AniflowPlay): AniflowPlay {
  const abs = (u?: string) => (u ? aniflowUrl(u) : u);
  return {
    ...p,
    streamUrl: abs(p.streamUrl),
    url: abs(p.url),
    m3u8: abs(p.m3u8),
    fullM3u8: abs(p.fullM3u8),
    videoUrl: abs(p.videoUrl),
    m3u8Endpoint: abs(p.m3u8Endpoint),
    fullM3u8Endpoint: abs(p.fullM3u8Endpoint),
    subtitles: (p.subtitles || []).map((s) => ({ ...s, url: abs(s.url) || s.url })),
    sources: (p.sources || []).map((s) => ({
      ...s,
      videoUrl: abs(s.videoUrl),
      m3u8: abs(s.m3u8),
      url: abs(s.url),
      subtitles: (s.subtitles || []).map((x) => ({ ...x, url: abs(x.url) || x.url })),
    })),
  };
}

export async function getAnimePlay(opts: { anilistId?: string; malId?: string; episode?: number; audio?: "en" | "jp" | string; server?: string }): Promise<AniflowPlay | null> {
  const q = new URLSearchParams();
  if (opts.anilistId) q.set("anilistId", opts.anilistId);
  if (opts.malId) q.set("malId", opts.malId);
  q.set("episode", String(opts.episode ?? 1));
  q.set("audio", opts.audio ?? "en");
  if (opts.server) q.set("server", opts.server);
  return getPlay(`${ANIFLOW_BASE_URL}/api/anime/play?${q.toString()}`);
}

export async function getMoviePlay(opts: { tmdbId: string; audio?: string; server?: string }): Promise<AniflowPlay | null> {
  const q = new URLSearchParams({ tmdb_id: opts.tmdbId, audio: opts.audio ?? "en" });
  if (opts.server) q.set("server", opts.server);
  return getPlay(`${ANIFLOW_BASE_URL}/api/movie/play?${q.toString()}`);
}

export async function getTVPlay(opts: { tmdbId: string; season?: number; episode?: number; audio?: string; server?: string }): Promise<AniflowPlay | null> {
  const q = new URLSearchParams({ tmdb_id: opts.tmdbId, season: String(opts.season ?? 1), episode: String(opts.episode ?? 1), audio: opts.audio ?? "en" });
  if (opts.server) q.set("server", opts.server);
  return getPlay(`${ANIFLOW_BASE_URL}/api/tv/play?${q.toString()}`);
}

// ---------- postMessage protocol ----------

export type AniflowCommandName = "play" | "pause" | "seek" | "setVolume" | "setMuted" | "setPlaybackRate" | "setProvider" | "getState" | "getStatus";

export interface AniflowCommand {
  source: "aniembed";
  version: 1;
  type: "command";
  name: AniflowCommandName;
  data?: Record<string, unknown>;
}

export function playerCommand(name: AniflowCommandName, data?: Record<string, unknown>): AniflowCommand {
  return { source: "aniembed", version: 1, type: "command", name, data };
}
