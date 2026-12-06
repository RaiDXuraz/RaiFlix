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
  subtitleUrl?: string; // alternate field name some servers use
  direct_url?: string;
  default?: boolean;
  isDefault?: boolean;
}

export interface AniflowSource {
  intro?: { start: number; end: number } | null;
  outro?: { start: number; end: number } | null;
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

const pendingPlay = new Map<string, Promise<AniflowPlay | null>>();
const recentPlay = new Map<string, { expires: number; play: AniflowPlay }>();

function getPlay(url: string): Promise<AniflowPlay | null> {
  const cached = recentPlay.get(url);
  if (cached && cached.expires > Date.now()) return Promise.resolve(cached.play);
  const pending = pendingPlay.get(url);
  if (pending) return pending;
  const request = fetchPlay(url).then((play) => {
    if (play) {
      if (recentPlay.size >= 100) recentPlay.delete(recentPlay.keys().next().value!);
      recentPlay.set(url, { play, expires: Date.now() + 30000 });
    }
    return play;
  }).finally(() => pendingPlay.delete(url));
  pendingPlay.set(url, request);
  return request;
}

const PLAY_ATTEMPTS = 2;
const PLAY_TIMEOUT_MS = 30000;
const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

class ProviderError extends Error {
  readonly retryable: boolean;
  constructor(message: string, retryable: boolean) {
    super(message);
    this.name = "ProviderError";
    this.retryable = retryable;
  }
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function isAbortError(error: unknown): boolean {
  return typeof error === "object" && error !== null && (error as { name?: string }).name === "AbortError";
}

function isRetryableNetworkError(error: unknown): boolean {
  if (isAbortError(error)) return true;
  if (typeof error !== "object" || error === null) return false;
  const message = (error as { message?: string }).message || "";
  return /fetch failed|network|econnreset|enotfound|eai_again|socket|timed out|timeout/i.test(message);
}

async function fetchPlayOnce(url: string): Promise<AniflowPlay | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PLAY_TIMEOUT_MS);
  try {
    const res = await fetch(url, { cache: "no-store", signal: controller.signal });
    if (!res.ok) {
      throw new ProviderError(
        `Streaming provider returned HTTP ${res.status}. Please retry later.`,
        RETRYABLE_STATUS.has(res.status),
      );
    }
    const json = (await res.json()) as AniflowPlay;
    return json?.success ? normalizePlay(json) : null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchPlay(url: string): Promise<AniflowPlay | null> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= PLAY_ATTEMPTS; attempt++) {
    try {
      return await fetchPlayOnce(url);
    } catch (error) {
      lastError = error;
      const retryable = error instanceof ProviderError ? error.retryable : isRetryableNetworkError(error);
      if (!retryable || attempt >= PLAY_ATTEMPTS) break;
      await delay(1000);
    }
  }
  if (isAbortError(lastError)) {
    throw new ProviderError("Streaming provider timed out. Please retry or use the Embed player.", false);
  }
  throw lastError;
}

// normalize a subtitle entry: pick a URL from either field, make it absolute, give it an id
function normalizeSubtitle(s: AniflowSubtitle, i: number, abs: (u?: string) => string | undefined): AniflowSubtitle {
  const raw = s.url || s.subtitleUrl;
  return { ...s, id: s.id || `sub-${i}`, url: abs(raw) || raw || "", default: s.default ?? s.isDefault };
}

function normalizePlay(p: AniflowPlay): AniflowPlay {
  const abs = (u?: string) => (u ? aniflowUrl(u) : u);
  const stream = p.m3u8 || p.streamUrl || p.videoUrl || p.url;
  const active = [...(p.sources || []), ...(p.allServers || [])].find((s) =>
    p.serverId ? s.id === p.serverId : Boolean(stream && [s.m3u8, s.videoUrl, s.url].includes(stream)),
  );
  const range = (value?: { start: number; end: number } | null) => {
    const start = Number(value?.start), end = Number(value?.end);
    return Number.isFinite(start) && Number.isFinite(end) && start >= 0 && end > start ? { start, end } : null;
  };
  return {
    ...p,
    intro: range(p.intro) || range(active?.intro),
    outro: range(p.outro) || range(active?.outro),
    streamUrl: abs(p.streamUrl),
    url: abs(p.url),
    m3u8: abs(p.m3u8),
    fullM3u8: abs(p.fullM3u8),
    videoUrl: abs(p.videoUrl),
    m3u8Endpoint: abs(p.m3u8Endpoint),
    fullM3u8Endpoint: abs(p.fullM3u8Endpoint),
    subtitles: (p.subtitles || []).map((s, i) => normalizeSubtitle(s, i, abs)),
    sources: (p.sources || []).map((s) => ({
      ...s,
      videoUrl: abs(s.videoUrl),
      m3u8: abs(s.m3u8),
      url: abs(s.url),
      subtitles: (s.subtitles || []).map((x, i) => normalizeSubtitle(x, i, abs)),
    })),
    allServers: (p.allServers || []).map((s) => ({
      ...s,
      videoUrl: abs(s.videoUrl),
      m3u8: abs(s.m3u8),
      url: abs(s.url),
      subtitles: (s.subtitles || []).map((x, i) => normalizeSubtitle(x, i, abs)),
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

function normAudio(audio?: string, fallback = "en"): string {
  if (!audio) return fallback;
  const a = audio.toLowerCase();
  if (a === "english" || a === "en") return "en";
  if (a === "japanese" || a === "jp" || a === "ja") return "jp";
  return audio;
}

export async function getMoviePlay(opts: { tmdbId: string; audio?: string; server?: string }): Promise<AniflowPlay | null> {
  const q = new URLSearchParams({ tmdb_id: opts.tmdbId, audio: normAudio(opts.audio) });
  if (opts.server) q.set("server", opts.server);
  return getPlay(`${ANIFLOW_BASE_URL}/api/movie/play?${q.toString()}`);
}

export async function getTVPlay(opts: { tmdbId: string; season?: number; episode?: number; audio?: string; server?: string }): Promise<AniflowPlay | null> {
  const q = new URLSearchParams({ tmdb_id: opts.tmdbId, season: String(opts.season ?? 1), episode: String(opts.episode ?? 1), audio: normAudio(opts.audio) });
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
