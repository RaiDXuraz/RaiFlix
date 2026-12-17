import { ListPage } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getTrendingAnime } from "@/lib/sources/anilist";
import { getTrendingMovies, getTrendingTV } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "Trending" };

export default async function TrendingPage({ searchParams }: { searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const anime = await getTrendingAnime(24, page);
  const [movies, tv] = hasTmdb ? await Promise.all([getTrendingMovies("week", page), getTrendingTV("week", page)]) : [[], []];
  const items = [...anime, ...(movies || []), ...(tv || [])];
  return <ListPage title="Trending" subtitle="What people are watching right now" items={items} page={page} prevHref={page > 1 ? `/trending?page=${page - 1}` : null} nextHref={items.length > 0 ? `/trending?page=${page + 1}` : null} />;
}
