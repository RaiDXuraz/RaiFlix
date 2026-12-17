import { ListPage } from "@/components/media/ListPage";
import { getTopAiring } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Top airing" };

export default async function TopAiringPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = await getTopAiring(48, page);
  return <ListPage title="Top airing" subtitle="Currently airing, most popular first" items={items} page={page} prevHref={page > 1 ? `/top-airing?page=${page - 1}` : null} nextHref={items.length >= 48 ? `/top-airing?page=${page + 1}` : null} />;
}
