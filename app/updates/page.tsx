import { ListPage } from "@/components/media/ListPage";
import { getNewEpisodes } from "@/lib/sources/anilist";

export const revalidate = 120;
export const metadata = { title: "New episodes" };

export default async function UpdatesPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = await getNewEpisodes(48, page);
  return <ListPage title="New episodes" subtitle="Fresh episodes, newest first" items={items} page={page} prevHref={page > 1 ? `/updates?page=${page - 1}` : null} nextHref={items.length >= 48 ? `/updates?page=${page + 1}` : null} />;
}
