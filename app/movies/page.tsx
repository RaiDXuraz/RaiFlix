import { HeroSpotlight } from "@/components/media/HeroSpotlight";
import { SectionRow } from "@/components/media/SectionRow";
import { TmdbNeeded } from "@/components/media/ListPage";
import { hasTmdb } from "@/lib/config";
import {
  getTrendingMovies, getTrendingTV, getPopularMovies, getPopularTV, getTopRatedMovies, getTopRatedTV, getNowPlayingMovies,
} from "@/lib/sources/tmdb";

export const revalidate = 300;
export const metadata = { title: "Movies & TV" };

// Movies & TV home. The Anime home lives at /.
export default async function MoviesHomePage() {
  if (!hasTmdb) return <TmdbNeeded what="Movies & TV" />;

  const [trendingMovies, trendingTV, popularMovies, popularTV, topMovies, topTV, nowPlaying] = await Promise.all([
    getTrendingMovies("week"), getTrendingTV("week"), getPopularMovies(), getPopularTV(), getTopRatedMovies(), getTopRatedTV(), getNowPlayingMovies(),
  ]);

  const hero = [...(trendingMovies || []).slice(0, 6), ...(trendingTV || []).slice(0, 3)];

  return (
    <>
      <HeroSpotlight items={hero} />

      <div className="wrap">
        <SectionRow title="Trending movies" items={trendingMovies || []} href="/movies/trending" />
        <SectionRow title="Trending series" items={trendingTV || []} href="/series/trending" />
        <SectionRow title="In theatres" items={nowPlaying || []} href="/movies/now-playing" />
        <SectionRow title="Popular movies" items={popularMovies || []} href="/movies/popular" />
        <SectionRow title="Popular series" items={popularTV || []} href="/series" />
        <SectionRow title="Top rated movies" items={topMovies || []} href="/movies/top-rated" />
        <SectionRow title="Top rated series" items={topTV || []} href="/series/top-rated" />
      </div>
    </>
  );
}
