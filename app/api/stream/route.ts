import { NextRequest, NextResponse } from "next/server";
import { getAnimePlay, getMoviePlay, getTVPlay } from "@/lib/sources/aniflow";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    return await resolveStream(req);
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Streaming provider is unreachable. Please retry later.",
    }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}

async function resolveStream(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const kind = sp.get("kind") || "anime"; // anime | movie | tv
  const audio = sp.get("audio") || undefined;
  const server = sp.get("server") || undefined;

  let play = null;

  if (kind === "movie") {
    const tmdbId = sp.get("tmdbId") || sp.get("id");
    if (tmdbId) {
      play = await getMoviePlay({ tmdbId, audio, server });
      if (!play) play = await getMoviePlay({ tmdbId, audio: "en", server });
      if (!play && server) play = await getMoviePlay({ tmdbId, audio: "en" });
    }
  } else if (kind === "tv") {
    const tmdbId = sp.get("tmdbId") || sp.get("id");
    if (tmdbId) {
      const season = Number(sp.get("season") || 1);
      const episode = Number(sp.get("episode") || 1);
      play = await getTVPlay({ tmdbId, season, episode, audio, server });
      if (!play) play = await getTVPlay({ tmdbId, season, episode, audio: "en", server });
      if (!play && server) play = await getTVPlay({ tmdbId, season, episode, audio: "en" });
    }
  } else {
    const anilistId = sp.get("anilistId") || undefined;
    const malId = sp.get("malId") || undefined;
    const episode = Number(sp.get("episode") || 1);
    const wantJp = audio === "jp" || audio === "japanese";
    if (anilistId || malId) {
      // prefer requested audio (default Japanese); fall back to English if that variant has no stream
      play = await getAnimePlay({ anilistId, malId, episode, audio: wantJp ? "jp" : "en", server });
      if (!play) play = await getAnimePlay({ anilistId, malId, episode, audio: wantJp ? "en" : "jp", server });
      if (!play && server) play = await getAnimePlay({ anilistId, malId, episode, audio: wantJp ? "jp" : "en" });
    }
  }

  if (!play) return NextResponse.json({ success: false, error: "stream not found" }, { status: 502 });
  return NextResponse.json(play, { headers: { "Cache-Control": "no-store" } });
}
