import { ListPage } from "@/components/media/ListPage";
import { getPopularAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Anime series" };

export default async function AnimePage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = await getPopularAnime(48, page);
  return <ListPage title="Anime series" subtitle="Popular anime, longest runners and seasonal hits" items={items} page={page} prevHref={page > 1 ? `/anime?page=${page - 1}` : null} nextHref={items.length >= 48 ? `/anime?page=${page + 1}` : null} />;
}
