import { SearchResults } from "@/components/media/SearchResults";

export const revalidate = 0;
export const metadata = { title: "Search anime" };

// Anime search. Movies & TV search lives at /movies/search.
export default async function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q || "").trim();
  return <SearchResults q={q} section="anime" />;
}
