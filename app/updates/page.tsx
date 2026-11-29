import { ListPage } from "@/components/media/ListPage";
import { getNewEpisodes } from "@/lib/sources/anilist";

export const revalidate = 120;
export const metadata = { title: "New episodes" };

export default async function UpdatesPage() {
  const items = await getNewEpisodes(48);
  return <ListPage title="New episodes" subtitle="Fresh episodes, newest first" items={items} />;
}
