import { ListPage } from "@/components/media/ListPage";
import { getUpcomingAnime } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Coming soon" };

export default async function TopUpcomingPage() {
  const items = await getUpcomingAnime(48);
  return <ListPage title="Coming soon" subtitle="Not yet released" items={items} />;
}
