import { ListPage, TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getTopRatedMovies } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "Top rated movies" };

export default async function TopRatedMoviesPage({ searchParams }: { searchParams: { page?: string } }) {
  if (!hasTmdb) return <TmdbNeeded what="Top rated movies" />;
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = (await getTopRatedMovies(page)) || [];
  return <ListPage title="Top rated movies" subtitle="The highest rated films of all time" items={items} page={page} prevHref={page > 1 ? `/movies/top-rated?page=${page - 1}` : null} nextHref={items.length >= 20 ? `/movies/top-rated?page=${page + 1}` : null} />;
}
