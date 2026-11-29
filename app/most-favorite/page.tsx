import { ListPage } from "@/components/media/ListPage";
import { getMostFavoriteAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Most favorited" };

export default async function MostFavoritePage() {
  const items = await getMostFavoriteAnime(48);
  return <ListPage title="Most favorited" subtitle="Loved by the community" items={items} />;
}
