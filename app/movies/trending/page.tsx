import { ListPage, TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getTrendingMovies } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "Trending movies" };

export default async function TrendingMoviesPage({ searchParams }: { searchParams: { page?: string } }) {
  if (!hasTmdb) return <TmdbNeeded what="Trending movies" />;
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = (await getTrendingMovies("week", page)) || [];
  return <ListPage title="Trending movies" subtitle="Trending this week" items={items} page={page} prevHref={page > 1 ? `/movies/trending?page=${page - 1}` : null} nextHref={items.length >= 20 ? `/movies/trending?page=${page + 1}` : null} />;
}
