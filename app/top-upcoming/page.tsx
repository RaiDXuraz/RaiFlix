import { ListPage } from "@/components/media/ListPage";
import { getUpcomingAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Coming soon" };

export default async function TopUpcomingPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = await getUpcomingAnime(48, page);
  return <ListPage title="Coming soon" subtitle="Not yet released" items={items} page={page} prevHref={page > 1 ? `/top-upcoming?page=${page - 1}` : null} nextHref={items.length >= 48 ? `/top-upcoming?page=${page + 1}` : null} />;
}
