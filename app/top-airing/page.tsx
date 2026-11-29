import { ListPage } from "@/components/media/ListPage";
import { getTopAiring } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Top airing" };

export default async function TopAiringPage() {
  const items = await getTopAiring(48);
  return <ListPage title="Top airing" subtitle="Currently airing, most popular first" items={items} />;
}
