import { ListPage } from "@/components/media/ListPage";
import { getAnimeMovies } from "@/lib/sources/anilist";

export const revalidate = 300;
export const metadata = { title: "Anime movies" };

export default async function AnimeMoviesPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const items = await getAnimeMovies(48, page);
  return <ListPage title="Anime movies" subtitle="Feature-length anime films" items={items} page={page} prevHref={page > 1 ? `/anime-movies?page=${page - 1}` : null} nextHref={items.length >= 48 ? `/anime-movies?page=${page + 1}` : null} />;
}
