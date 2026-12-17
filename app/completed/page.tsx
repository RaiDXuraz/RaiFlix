import { ListPage } from "@/components/media/ListPage";
import { getCompletedAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Completed" };

export default async function CompletedPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = await getCompletedAnime(48, page);
  return <ListPage title="Completed" subtitle="Finished series you can binge" items={items} page={page} prevHref={page > 1 ? `/completed?page=${page - 1}` : null} nextHref={items.length >= 48 ? `/completed?page=${page + 1}` : null} />;
}
