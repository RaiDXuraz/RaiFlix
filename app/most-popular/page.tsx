import { ListPage } from "@/components/media/ListPage";
import { getPopularAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Most popular" };

export default async function MostPopularPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = await getPopularAnime(48, page);
  return <ListPage title="Most popular" subtitle="All-time favourites" items={items} page={page} prevHref={page > 1 ? `/most-popular?page=${page - 1}` : null} nextHref={items.length >= 48 ? `/most-popular?page=${page + 1}` : null} />;
}
