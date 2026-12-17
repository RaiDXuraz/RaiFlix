import { ListPage, TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getPopularTV } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "TV series" };

export default async function SeriesPage({ searchParams }: { searchParams: { page?: string } }) {
  if (!hasTmdb) return <TmdbNeeded what="TV series" />;
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = (await getPopularTV(page)) || [];
  return <ListPage title="TV series" subtitle="Popular series" items={items} page={page} prevHref={page > 1 ? `/series?page=${page - 1}` : null} nextHref={items.length >= 20 ? `/series?page=${page + 1}` : null} />;
}
