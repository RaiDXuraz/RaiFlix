import { MediaGrid } from "@/components/media/MediaCard";
import { hasTmdb } from "@/lib/config";
import { searchAnime } from "@/lib/sources/anilist";
import { searchTmdb } from "@/lib/sources/tmdb";
import type { Media } from "@/lib/models/media";

export const revalidate = 0;
export const metadata = { title: "Search" };

export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q || "").trim();
  let results: Media[] = [];
  if (q) {
    const [anime, tmdb] = await Promise.all([searchAnime(q, 24), hasTmdb ? searchTmdb(q) : Promise.resolve([])]);
    results = [...anime, ...tmdb];
  }

  return (
    <div className="wrap py-8">
      <h1 className="section-title mb-1 text-2xl">Search</h1>
      <p className="mb-6 text-sm text-mute">{q ? `Results for “${q}”` : "Type a query in the header search box."}{!hasTmdb && q ? " (anime only — add TMDB key for movies/series)" : ""}</p>
      {q && (results.length ? <MediaGrid items={results} /> : <p className="rounded border border-line bg-panel p-8 text-center text-mute">No results.</p>)}
    </div>
  );
}
