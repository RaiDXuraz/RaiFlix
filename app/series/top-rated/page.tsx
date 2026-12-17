import { ListPage, TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getTopRatedTV } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "Top rated series" };

export default async function TopRatedSeriesPage({ searchParams }: { searchParams: { page?: string } }) {
  if (!hasTmdb) return <TmdbNeeded what="Top rated series" />;
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = (await getTopRatedTV(page)) || [];
  return <ListPage title="Top rated series" subtitle="The highest rated shows of all time" items={items} page={page} prevHref={page > 1 ? `/series/top-rated?page=${page - 1}` : null} nextHref={items.length >= 20 ? `/series/top-rated?page=${page + 1}` : null} />;
}
