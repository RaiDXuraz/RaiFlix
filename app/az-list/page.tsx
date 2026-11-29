import Link from "next/link";
import { MediaGrid } from "@/components/media/MediaCard";
import { getPopularAnime } from "@/lib/sources/anilist";
import { displayTitle } from "@/lib/models/media";

export const revalidate = 300;
export const metadata = { title: "A–Z list" };

const LETTERS = ["All", ...Array.from({ length: 26 }, (_, i) => String.fromCharCode(65 + i))];

export default async function AzListPage({ searchParams }: { searchParams: { letter?: string } }) {
  const letter = (searchParams.letter || "All").toUpperCase();
  // AniList has no letter filter; fetch a large slice and filter client-server side
  const all = await getPopularAnime(200, 1);
  const filtered = letter === "ALL"
    ? all
    : all.filter((m) => displayTitle(m).toUpperCase().startsWith(letter)).sort((a, b) => displayTitle(a).localeCompare(displayTitle(b)));

  return (
    <div className="wrap py-8">
      <h1 className="section-title mb-4 text-2xl">A–Z list</h1>
      <div className="mb-6 flex flex-wrap gap-1.5">
        {LETTERS.map((l) => (
          <Link key={l} href={l === "All" ? "/az-list" : `/az-list?letter=${l}`} className={`rounded-xs px-2.5 py-1 text-sm font-semibold ${letter === l.toUpperCase() ? "bg-accent text-[#fff]" : "bg-panel-2 text-soft hover:text-ink"}`}>{l}</Link>
        ))}
      </div>
      {filtered.length ? <MediaGrid items={filtered} /> : <p className="rounded border border-line bg-panel p-8 text-center text-mute">Nothing starting with “{letter}” in this slice.</p>}
    </div>
  );
}
