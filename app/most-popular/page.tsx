import { ListPage } from "@/components/media/ListPage";
import { getPopularAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Most popular" };

export default async function MostPopularPage() {
  const items = await getPopularAnime(48);
  return <ListPage title="Most popular" subtitle="All-time favourites" items={items} />;
}
