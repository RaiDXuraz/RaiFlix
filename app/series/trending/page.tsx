import { ListPage, TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getTrendingTV } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "Trending series" };

export default async function TrendingSeriesPage({ searchParams }: { searchParams: { page?: string } }) {
  if (!hasTmdb) return <TmdbNeeded what="Trending series" />;
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = (await getTrendingTV("week", page)) || [];
  return <ListPage title="Trending series" subtitle="Series trending this week" items={items} page={page} prevHref={page > 1 ? `/series/trending?page=${page - 1}` : null} nextHref={items.length >= 20 ? `/series/trending?page=${page + 1}` : null} />;
}
