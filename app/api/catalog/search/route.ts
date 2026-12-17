import { NextRequest, NextResponse } from "next/server";
import { hasTmdb } from "@/lib/config";
import { searchAnime } from "@/lib/sources/anilist";
import { searchTmdb } from "@/lib/sources/tmdb";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const q = (req.nextUrl.searchParams.get("q") || "").trim();
  const section = req.nextUrl.searchParams.get("section") === "movies" ? "movies" : "anime";
  if (!q) return NextResponse.json({ results: [] });

  const results = section === "movies"
    ? (hasTmdb ? await searchTmdb(q) : [])
    : await searchAnime(q, 24);

  return NextResponse.json({ results });
}
