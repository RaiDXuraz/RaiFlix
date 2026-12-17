import { ListPage, TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getPopularMovies } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "Popular movies" };

export default async function PopularMoviesPage({ searchParams }: { searchParams: { page?: string } }) {
  if (!hasTmdb) return <TmdbNeeded what="Popular movies" />;
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = (await getPopularMovies(page)) || [];
  return <ListPage title="Popular movies" subtitle="What everyone is watching right now" items={items} page={page} prevHref={page > 1 ? `/movies/popular?page=${page - 1}` : null} nextHref={items.length >= 20 ? `/movies/popular?page=${page + 1}` : null} />;
}
