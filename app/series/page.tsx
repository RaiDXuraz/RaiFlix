import { ListPage, TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getPopularTV } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "TV series" };

export default async function SeriesPage() {
  if (!hasTmdb) return <TmdbNeeded what="TV series" />;
  const items = (await getPopularTV()) || [];
  return <ListPage title="TV series" subtitle="Popular series" items={items} />;
}
