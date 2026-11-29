"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Hls from "hls.js";
import type { AniflowPlay, AniflowSource, AniflowAudioTrack, AniflowSubtitle } from "@/lib/sources/aniflow";
import { embedAnimeUrl, embedMovieUrl, embedTVUrl, playerCommand } from "@/lib/sources/aniflow";
import { readLocal, writeLocal } from "@/lib/utils";

export type StreamKind = "anime" | "movie" | "tv";

export interface PlayerProps {
  kind: StreamKind;
  ids: { anilistId?: string; malId?: string; tmdbId?: string; id?: string; idSource?: "ani" | "mal" };
  title: string;
  episode?: number;
  season?: number;
  poster?: string | null;
  backdrop?: string | null;
  audioDefault?: string; // english | japanese | en | jp
  /** key for saving progress */
  progressKey?: string;
  /** where auto-next should go when this finishes */
  nextHref?: string;
  /** watch-page href saved for "continue watching" */
  saveHref?: string;
  /** called with current progress (seconds) */
  onProgress?: (p: { currentTime: number; duration: number }) => void;
}

const CONTINUE_KEY = "ms.continue";

interface ContinueRecord {
  key: string; kind: string; title: string; poster?: string | null;
  episode?: number; season?: number; currentTime: number; duration: number; updatedAt: number;
  ids?: PlayerProps["ids"]; streamKind?: StreamKind; href?: string;
}

function buildEmbedSrc(props: PlayerProps, audio: string, server?: string, startAt?: number): string {
  const { kind, ids, episode = 1, season = 1 } = props;
  if (kind === "movie") return embedMovieUrl({ tmdbId: ids.tmdbId || ids.id || "", audio, server, startAt });
  if (kind === "tv") return embedTVUrl({ tmdbId: ids.tmdbId || ids.id || "", season, episode, audio, server, startAt });
  const idSource = ids.idSource || (ids.anilistId ? "ani" : "mal");
  const id = ids.anilistId || ids.malId || ids.id || "";
  return embedAnimeUrl({ idSource, id, episode, audio, server, startAt, autoskipIntro: true, autoskipOutro: true });
}

export function Player(props: PlayerProps) {
  const { kind, ids, title, episode = 1, season = 1, backdrop, poster, audioDefault = "english", progressKey, onProgress, nextHref, saveHref } = props;

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const hlsRef = useRef<Hls | null>(null);
  const lastSave = useRef(0);

  const [mode, setMode] = useState<"hls" | "iframe">("hls");
  const [audio, setAudio] = useState<string>(audioDefault === "jp" || audioDefault === "japanese" ? "japanese" : audioDefault === "en" ? "english" : audioDefault);
  const [server, setServer] = useState<string | undefined>(undefined);
  const [play, setPlay] = useState<AniflowPlay | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [subtitleTrack, setSubtitleTrack] = useState<string>(""); // subtitle id or "" off
  const [speed, setSpeed] = useState(1);
  const [showIntroSkip, setShowIntroSkip] = useState(false);
  const [showOutroSkip, setShowOutroSkip] = useState(false);
  const [autoSkip, setAutoSkip] = useState(true);
  const [autoNext, setAutoNext] = useState(true);
  const [startAt] = useState<number>(() => {
    if (!progressKey) return 0;
    const list = readLocal<ContinueRecord[]>(CONTINUE_KEY, []);
    return list.find((r) => r.key === progressKey)?.currentTime || 0;
  });

  // ---- fetch stream ----
  const load = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const q = new URLSearchParams({ kind });
      if (ids.anilistId) q.set("anilistId", ids.anilistId);
      if (ids.malId) q.set("malId", ids.malId);
      if (ids.tmdbId || ids.id) q.set("tmdbId", ids.tmdbId || ids.id || "");
      if (kind === "anime") q.set("episode", String(episode));
      if (kind === "tv") { q.set("episode", String(episode)); q.set("season", String(season)); }
      const a = kind === "anime" ? (audio === "japanese" ? "jp" : "en") : audio;
      q.set("audio", a);
      if (server) q.set("server", server);
      const res = await fetch(`/api/stream?${q.toString()}`);
      const data = (await res.json()) as AniflowPlay;
      if (!res.ok || !data.success) throw new Error("stream not found");
      setPlay(data);
      if (data.audio_fallback) setNotice("No English dub for this episode â€” playing Japanese with subtitles.");
      else setNotice(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "failed to load stream");
      setPlay(null);
    } finally { setLoading(false); }
  }, [kind, ids.anilistId, ids.malId, ids.tmdbId, ids.id, episode, season, audio, server]);

  useEffect(() => { if (mode === "hls") load(); }, [mode, load]);

  const src = play?.m3u8 || play?.streamUrl || play?.videoUrl || play?.url || "";
  const subtitles: AniflowSubtitle[] = play?.subtitles || [];
  const audioTracks: AniflowAudioTrack[] = play?.audioTracks || [];
  const servers: AniflowSource[] = play?.sources || play?.allServers || [];

  // ---- hls.js attach ----
  useEffect(() => {
    const video = videoRef.current;
    if (mode !== "hls" || !video || !src) return;
    if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }

    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hlsRef.current = hls;
      hls.loadSource(src);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => { video.play().catch(() => {}); applySpeed(video); });
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) hls.startLoad();
          else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) hls.recoverMediaError();
          else setError("playback error â€” try another server");
        }
      });
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = src;
      video.play().catch(() => {});
    } else {
      setError("HLS not supported in this browser");
    }
    return () => { hlsRef.current?.destroy(); hlsRef.current = null; };
  }, [src, mode]);

  function applySpeed(v: HTMLVideoElement) { v.playbackRate = speed; }
  useEffect(() => { if (videoRef.current) videoRef.current.playbackRate = speed; }, [speed]);

  // ---- subtitles ----
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    // clear
    Array.from(v.textTracks).forEach((t) => { if (t.label.startsWith("__aniflow")) t.mode = "hidden"; });
    // remove previous injected tracks
    Array.from(v.querySelectorAll("track")).forEach((t) => t.remove());
    if (!subtitleTrack) return;
    const sub = subtitles.find((s) => s.id === subtitleTrack);
    if (!sub) return;
    const track = document.createElement("track");
    track.kind = "subtitles";
    track.label = "__aniflow_" + (sub.label || sub.language || "sub");
    track.srclang = sub.language || "en";
    track.src = sub.url;
    track.default = true;
    v.appendChild(track);
    setTimeout(() => {
      const t = Array.from(v.textTracks).find((x) => x.label === track.label);
      if (t) t.mode = "showing";
    }, 100);
  }, [subtitleTrack, subtitles, src]);

  // ---- progress + skip ----
  const saveProgress = useCallback(() => {
    const v = videoRef.current; if (!v || !progressKey) return;
    const now = Date.now();
    if (now - lastSave.current < 5000) return; lastSave.current = now;
    const rec: ContinueRecord = {
      key: progressKey, kind, title, poster: poster ?? backdrop ?? null,
      episode, season, currentTime: Math.floor(v.currentTime), duration: Math.floor(v.duration || 0),
      updatedAt: now, ids, streamKind: kind, href: saveHref,
    };
    const list = readLocal<ContinueRecord[]>(CONTINUE_KEY, []).filter((r) => r.key !== progressKey);
    // drop near-finished
    if (rec.duration && rec.currentTime / rec.duration > 0.95) { writeLocal(CONTINUE_KEY, list); return; }
    writeLocal(CONTINUE_KEY, [rec, ...list].slice(0, 50));
    onProgress?.({ currentTime: rec.currentTime, duration: rec.duration });
  }, [progressKey, kind, title, poster, backdrop, episode, season, ids, onProgress]);

  function onTimeUpdate() {
    const v = videoRef.current; if (!v) return;
    saveProgress();
    const t = v.currentTime;
    const intro = play?.intro; const outro = play?.outro;
    if (intro) {
      const inIntro = t >= intro.start && t < intro.end - 1;
      setShowIntroSkip(inIntro);
      if (autoSkip && inIntro) v.currentTime = intro.end;
    }
    if (outro) {
      const inOutro = t >= outro.start && t < outro.end - 1;
      setShowOutroSkip(inOutro);
      if (autoSkip && inOutro) v.currentTime = outro.end;
    }
  }

  // resume
  useEffect(() => {
    const v = videoRef.current; if (!v || !startAt) return;
    const onMeta = () => { v.currentTime = startAt; };
    v.addEventListener("loadedmetadata", onMeta, { once: true });
    return () => v.removeEventListener("loadedmetadata", onMeta);
  }, [startAt, src]);

  // iframe postMessage forwarding + sync
  useEffect(() => {
    function onMessage(e: MessageEvent) {
      const d = e.data;
      if (!d) return;
      if (d.type === "watching-log") { /* could sync progress */ }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const iframeSrc = mode === "iframe" ? buildEmbedSrc(props, audio, server, startAt) : "";

  function sendCommand(name: string, data?: Record<string, unknown>) {
    iframeRef.current?.contentWindow?.postMessage(playerCommand(name as never, data), "*");
  }

  // ---- render ----
  return (
    <div className="w-full">
      <div className="relative aspect-video w-full overflow-hidden rounded bg-black ring-1 ring-line">
        {mode === "hls" ? (
          <>
            {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
            <video
              ref={videoRef}
              className="h-full w-full bg-black"
              controls
              playsInline
              preload="metadata"
              poster={backdrop || poster || undefined}
              onTimeUpdate={onTimeUpdate}
              onPause={saveProgress}
              onEnded={() => { saveProgress(); if (autoNext && nextHref) { if (videoRef.current) videoRef.current.currentTime = 0; window.location.assign(nextHref); } }}
            />
            {(loading || error) && (
              <div className="pointer-events-none absolute inset-0 grid place-items-center bg-black/60 text-sm">
                {loading ? <span className="animate-pulse">Loading streamâ€¦</span> : <span className="pointer-events-auto rounded bg-panel px-3 py-2 text-bad">{error}</span>}
              </div>
            )}
            {notice && <div className="absolute left-2 top-2 rounded bg-panel/90 px-2 py-1 text-xs text-warn">{notice}</div>}
            {showIntroSkip && play?.intro && (
              <button className="absolute bottom-16 right-3 rounded bg-accent px-3 py-1.5 text-sm font-bold text-[#fff]" onClick={() => { if (videoRef.current) videoRef.current.currentTime = play.intro!.end; }}>Skip intro</button>
            )}
            {showOutroSkip && play?.outro && (
              <button className="absolute bottom-16 right-3 rounded bg-accent px-3 py-1.5 text-sm font-bold text-[#fff]" onClick={() => { if (videoRef.current) videoRef.current.currentTime = play.outro!.end; }}>Skip outro</button>
            )}
          </>
        ) : (
          <iframe
            ref={iframeRef}
            title={title}
            src={iframeSrc}
            className="h-full w-full border-0"
            allowFullScreen
            allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          />
        )}
      </div>

      {/* toolbar */}
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
        {/* mode */}
        <div className="flex overflow-hidden rounded-sm border border-line">
          <button className={`px-3 py-1.5 ${mode === "hls" ? "bg-accent text-[#fff] font-bold" : "bg-panel-2 text-soft"}`} onClick={() => setMode("hls")}>Player</button>
          <button className={`px-3 py-1.5 ${mode === "iframe" ? "bg-accent text-[#fff] font-bold" : "bg-panel-2 text-soft"}`} onClick={() => setMode("iframe")}>Embed</button>
        </div>

        {/* audio */}
        {kind === "anime" ? (
          <div className="flex overflow-hidden rounded-sm border border-line" aria-label="Audio">
            {["english", "japanese"].map((a) => (
              <button key={a} className={`px-3 py-1.5 capitalize ${audio === a ? "bg-accent text-[#fff] font-bold" : "bg-panel-2 text-soft"}`} onClick={() => setAudio(a)}>
                {a === "english" ? "DUB" : "SUB"}
              </button>
            ))}
          </div>
        ) : audioTracks.length > 1 ? (
          <select aria-label="Audio" className="rounded-sm border border-line bg-panel-2 px-2 py-1.5" value={audio} onChange={(e) => setAudio(e.target.value)}>
            {audioTracks.map((t) => <option key={t.id} value={t.lang || t.id}>{t.label || t.name || t.lang}</option>)}
          </select>
        ) : null}

        {/* server */}
        {servers.length > 1 && mode === "hls" && (
          <select aria-label="Server" className="rounded-sm border border-line bg-panel-2 px-2 py-1.5" value={server ?? ""} onChange={(e) => setServer(e.target.value || undefined)}>
            <option value="">Auto server</option>
            {servers.map((s) => <option key={s.id} value={s.id}>{s.name || s.serverName || s.server || s.id}</option>)}
          </select>
        )}
        {servers.length > 1 && mode === "iframe" && (
          <select aria-label="Server" className="rounded-sm border border-line bg-panel-2 px-2 py-1.5" value={server ?? ""} onChange={(e) => setServer(e.target.value || undefined)}>
            <option value="">Auto server</option>
            {servers.map((s) => <option key={s.id} value={s.id}>{s.name || s.serverName || s.server || s.id}</option>)}
          </select>
        )}

        {/* subtitles */}
        {mode === "hls" && subtitles.length > 0 && (
          <select aria-label="Subtitles" className="rounded-sm border border-line bg-panel-2 px-2 py-1.5" value={subtitleTrack} onChange={(e) => setSubtitleTrack(e.target.value)}>
            <option value="">Subtitles off</option>
            {subtitles.map((s) => <option key={s.id} value={s.id}>{s.label || s.language}</option>)}
          </select>
        )}

        {/* speed */}
        {mode === "hls" && (
          <select aria-label="Speed" className="rounded-sm border border-line bg-panel-2 px-2 py-1.5" value={speed} onChange={(e) => setSpeed(Number(e.target.value))}>
            {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((s) => <option key={s} value={s}>{s}Ã—</option>)}
          </select>
        )}

        {/* auto toggles */}
        {kind === "anime" && (
          <label className="flex items-center gap-1.5 rounded-sm border border-line bg-panel-2 px-2 py-1.5 text-soft">
            <input type="checkbox" checked={autoSkip} onChange={(e) => setAutoSkip(e.target.checked)} /> Auto skip
          </label>
        )}
        <label className="flex items-center gap-1.5 rounded-sm border border-line bg-panel-2 px-2 py-1.5 text-soft">
          <input type="checkbox" checked={autoNext} onChange={(e) => setAutoNext(e.target.checked)} /> Auto next
        </label>

        {/* iframe controls */}
        {mode === "iframe" && (
          <div className="flex gap-1">
            <button className="rounded-sm border border-line bg-panel-2 px-2 py-1.5" onClick={() => sendCommand("play")}>â–¶</button>
            <button className="rounded-sm border border-line bg-panel-2 px-2 py-1.5" onClick={() => sendCommand("pause")}>â¸</button>
          </div>
        )}
      </div>

      {error && mode === "hls" && (
        <div className="mt-2 rounded border border-bad/40 bg-bad/10 p-3 text-sm">
          <p className="text-bad">Couldn&apos;t load this stream. Try another server, or switch to <b>Embed</b> mode.</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button className="btn-soft" onClick={() => load()}>Retry</button>
            <button className="btn-soft" onClick={() => setMode("iframe")}>Use embed player</button>
          </div>
        </div>
      )}
    </div>
  );
}
