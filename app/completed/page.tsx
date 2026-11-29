import { ListPage } from "@/components/media/ListPage";
import { getCompletedAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Completed" };

export default async function CompletedPage() {
  const items = await getCompletedAnime(48);
  return <ListPage title="Completed" subtitle="Finished series you can binge" items={items} />;
}
