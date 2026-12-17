import { SearchResults } from "@/components/media/SearchResults";

export const revalidate = 0;
export const metadata = { title: "Search movies & TV" };

export default async function MovieSearchPage({ searchParams }: { searchParams: { q?: string } }) {
  const q = (searchParams.q || "").trim();
  return <SearchResults q={q} section="movies" />;
}
