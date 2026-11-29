import { ListPage } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import { getTrendingAnime } from "@/lib/sources/anilist";
import { getTrendingMovies, getTrendingTV } from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "Trending" };

export default async function TrendingPage() {
  const anime = await getTrendingAnime(24);
  const [movies, tv] = hasTmdb ? await Promise.all([getTrendingMovies("week"), getTrendingTV("week")]) : [[], []];
  // interleave-ish: anime first
  const items = [...anime, ...(movies || []), ...(tv || [])];
  return <ListPage title="Trending" subtitle="What people are watching right now" items={items} />;
}
