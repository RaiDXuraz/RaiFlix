import { NextRequest, NextResponse } from "next/server";
import { hasTmdb } from "@/lib/config";
import { searchAnime } from "@/lib/sources/anilist";
import { searchTmdb } from "@/lib/sources/tmdb";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  if (!q) return NextResponse.json({ results: [] });
  const [anime, tmdb] = await Promise.all([
    searchAnime(q, 24),
    hasTmdb ? searchTmdb(q) : Promise.resolve([]),
  ]);
  // anime first, then movies/series
  return NextResponse.json({ results: [...anime, ...tmdb] });
}
