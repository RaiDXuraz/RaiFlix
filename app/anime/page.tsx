import { ListPage } from "@/components/media/ListPage";
import { getPopularAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Anime series" };

export default async function AnimePage() {
  const items = await getPopularAnime(48);
  return <ListPage title="Anime series" subtitle="Popular anime, longest runners and seasonal hits" items={items} />;
}
