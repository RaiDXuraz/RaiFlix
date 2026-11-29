import { ListPage, TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getPopularMovies } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "Movies" };

export default async function MoviesPage() {
  if (!hasTmdb) return <TmdbNeeded what="Movies" />;
  const items = (await getPopularMovies()) || [];
  return <ListPage title="Movies" subtitle="Popular movies" items={items} />;
}
