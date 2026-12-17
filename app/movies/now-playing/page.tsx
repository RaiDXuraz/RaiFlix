import { ListPage, TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getNowPlayingMovies } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "In theatres" };

export default async function NowPlayingMoviesPage({ searchParams }: { searchParams: { page?: string } }) {
  if (!hasTmdb) return <TmdbNeeded what="In theatres" />;
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = (await getNowPlayingMovies(page)) || [];
  return <ListPage title="In theatres" subtitle="Movies playing in cinemas now" items={items} page={page} prevHref={page > 1 ? `/movies/now-playing?page=${page - 1}` : null} nextHref={items.length >= 20 ? `/movies/now-playing?page=${page + 1}` : null} />;
}
