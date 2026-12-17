import { HeroSpotlight } from "@/components/media/HeroSpotlight";
import { SectionRow } from "@/components/media/SectionRow";
import { TopAnime } from "@/components/media/TopAnime";
import { TopTables } from "@/components/media/TopTables";
import {
  getTrendingAnime, getPopularAnime, getTopAiring, getNewEpisodes, getAnimeMovies, getCompletedAnime, getMostFavoriteAnime, getRecentlyAddedAnime,
} from "@/lib/sources/anilist";

export const revalidate = 300;

// Anime home. The Movies & TV home lives at /movies.
export default async function HomePage() {
  const [trending, topAiring, popular, newEps, animeMovies, completed, favorites, recentlyAdded] = await Promise.all([
    getTrendingAnime(12), getTopAiring(12), getPopularAnime(12), getNewEpisodes(12), getAnimeMovies(12), getCompletedAnime(12), getMostFavoriteAnime(12), getRecentlyAddedAnime(12),
  ]);

  const animeHero = trending.slice(0, 7);

  return (
    <>
      <HeroSpotlight items={animeHero} />

      <div className="wrap">
        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            <SectionRow title="Trending" items={trending} href="/trending" />
            <SectionRow title="Top airing" items={topAiring} href="/top-airing" />
            <SectionRow title="Anime movies" items={animeMovies} href="/anime-movies" />

            <TopTables tabs={[
              { name: "new-release", label: "New release", href: "/updates", items: newEps.length ? newEps : trending },
              { name: "new-added", label: "Newly added", href: "/top-airing", items: recentlyAdded.length ? recentlyAdded : topAiring },
              { name: "completed", label: "Just completed", href: "/completed", items: completed },
            ]} />

            <SectionRow title="Most popular anime" items={popular} href="/most-popular" />
            <SectionRow title="Most favorited" items={favorites} href="/most-favorite" />
            <SectionRow title="Completed" items={completed} href="/completed" />
          </div>

          <aside className="space-y-6">
            <TopAnime />
          </aside>
        </div>
      </div>
    </>
  );
}
