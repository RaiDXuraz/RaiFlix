import { ListPage } from "@/components/media/ListPage";
import { getMostFavoriteAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Most favorited" };

export default async function MostFavoritePage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = await getMostFavoriteAnime(48, page);
  return <ListPage title="Most favorited" subtitle="Loved by the community" items={items} page={page} prevHref={page > 1 ? `/most-favorite?page=${page - 1}` : null} nextHref={items.length >= 48 ? `/most-favorite?page=${page + 1}` : null} />;
}
