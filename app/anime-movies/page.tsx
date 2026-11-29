import { ListPage } from "@/components/media/ListPage";
import { getAnimeMovies } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Anime movies" };

export default async function AnimeMoviesPage() {
  const items = await getAnimeMovies(48);
  return <ListPage title="Anime movies" subtitle="Feature-length anime films" items={items} />;
}
