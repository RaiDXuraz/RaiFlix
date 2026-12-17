import { MediaGrid } from "@/components/media/MediaCard";
import { hasTmdb } from "@/lib/config";
import { searchAnime } from "@/lib/sources/anilist";
import { searchTmdb } from "@/lib/sources/tmdb";
import type { Media } from "@/lib/models/media";

// Shared search page body. Each section only searches its own catalog.
export async function SearchResults({ q, section }: { q: string; section: "anime" | "movies" }) {
  let results: Media[] = [];
  if (q) {
    if (section === "anime") results = await searchAnime(q, 30);
    else if (hasTmdb) results = await searchTmdb(q, 1);
  }

  const heading = section === "anime" ? "Search anime" : "Search movies & TV";
  const hint = section === "movies" && !hasTmdb ? " (add a TMDB key to search movies and series)" : "";

  return (
    <div className="wrap py-8">
      <h1 className="section-title mb-1 text-2xl">{heading}</h1>
      <p className="mb-6 text-sm text-mute">{q ? `Results for “${q}”${hint}` : "Type a query in the header search box."}</p>
      {q && (results.length
        ? <MediaGrid items={results} />
        : <p className="rounded border border-line bg-panel p-8 text-center text-mute">No results.</p>)}
    </div>
  );
}
