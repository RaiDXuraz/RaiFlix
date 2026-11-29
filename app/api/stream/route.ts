import { NextRequest, NextResponse } from "next/server";
import { getAnimePlay, getMoviePlay, getTVPlay } from "@/lib/sources/aniflow";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const kind = sp.get("kind") || "anime"; // anime | movie | tv
  const audio = sp.get("audio") || undefined;
  const server = sp.get("server") || undefined;

  let play = null;

  if (kind === "movie") {
    const tmdbId = sp.get("tmdbId") || sp.get("id");
    if (tmdbId) play = await getMoviePlay({ tmdbId, audio, server });
  } else if (kind === "tv") {
    const tmdbId = sp.get("tmdbId") || sp.get("id");
    if (tmdbId) play = await getTVPlay({ tmdbId, season: Number(sp.get("season") || 1), episode: Number(sp.get("episode") || 1), audio, server });
  } else {
    const anilistId = sp.get("anilistId") || undefined;
    const malId = sp.get("malId") || undefined;
    const episode = Number(sp.get("episode") || 1);
    if (anilistId || malId) play = await getAnimePlay({ anilistId, malId, episode, audio: audio === "jp" || audio === "japanese" ? "jp" : "en", server });
  }

  if (!play) return NextResponse.json({ success: false, error: "stream not found" }, { status: 502 });
  return NextResponse.json(play, { headers: { "Cache-Control": "no-store" } });
}
