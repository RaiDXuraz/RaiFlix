import { HeroSpotlight } from "@/components/media/HeroSpotlight";
import { SectionRow } from "@/components/media/SectionRow";
import { TopAnime } from "@/components/media/TopAnime";
import { TopTables } from "@/components/media/TopTables";
import { hasTmdb } from "@/lib/config";
import {
  getTrendingAnime, getPopularAnime, getTopAiring, getNewEpisodes, getAnimeMovies, getCompletedAnime, getUpcomingAnime, getMostFavoriteAnime, getRecentlyAddedAnime,
} from "@/lib/sources/anilist";
import { getTrendingMovies, getTrendingTV, getPopularMovies, getPopularTV } from "@/lib/sources/tmdb";

export const revalidate = 300;

export default async function HomePage() {
  const movieRequest = hasTmdb
    ? Promise.all([getTrendingMovies("week"), getTrendingTV("week"), getPopularMovies(), getPopularTV()])
    : Promise.resolve([[], [], [], []]);
  const [trending, topAiring, popular, newEps, animeMovies, completed, upcoming, favorites, recentlyAdded] = await Promise.all([
    getTrendingAnime(12), getTopAiring(12), getPopularAnime(12), getNewEpisodes(12), getAnimeMovies(12), getCompletedAnime(12), getUpcomingAnime(12), getMostFavoriteAnime(12), getRecentlyAddedAnime(12),
  ]);

  const [movies, tv, popularMovies, popularTV] = await movieRequest;

  const heroPool = [...trending.slice(0, 7), ...(movies || []).slice(0, 2)];

  return (
    <>
      <HeroSpotlight items={heroPool} />

      <div className="wrap">
        {!hasTmdb && (
          <div className="mt-6 rounded border border-warn/40 bg-warn/10 p-4 text-sm text-soft">
            <b className="text-warn">Movies &amp; TV need a TMDB key.</b> Add <code className="rounded bg-panel-2 px-1">TMDB_API_KEY</code> to <code className="rounded bg-panel-2 px-1">.env.local</code>. Anime works without it.
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
          <div className="min-w-0">
            <SectionRow title="Latest episode" items={newEps} href="/updates" />
            <SectionRow title="Trending" items={trending} href="/trending" />
            <SectionRow title="Top airing" items={topAiring} href="/top-airing" />
            {hasTmdb && <SectionRow title="Trending movies" items={movies || []} href="/movies" />}
            {hasTmdb && <SectionRow title="Trending series" items={tv || []} href="/series" />}
            <SectionRow title="Upcoming anime" items={upcoming} href="/top-upcoming" />
            <SectionRow title="Anime movies" items={animeMovies} href="/anime-movies" />

            <TopTables tabs={[
              { name: "new-release", label: "New release", href: "/updates", items: newEps.length ? newEps : trending },
              { name: "new-added", label: "Newly added", href: "/top-airing", items: recentlyAdded.length ? recentlyAdded : topAiring },
              { name: "completed", label: "Just completed", href: "/completed", items: completed },
            ]} />

            <SectionRow title="Most popular anime" items={popular} href="/most-popular" />
            {hasTmdb && <SectionRow title="Popular movies" items={popularMovies || []} href="/movies" />}
            {hasTmdb && <SectionRow title="Popular series" items={popularTV || []} href="/series" />}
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
