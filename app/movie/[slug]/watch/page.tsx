import Link from "next/link";
import { notFound } from "next/navigation";
import { Player } from "@/components/player/Player";
import { SectionRow } from "@/components/media/SectionRow";
import { hasTmdb } from "@/lib/config";
import { displayTitle } from "@/lib/models/media";
import { getMovie, getRecommendedMovies, getSimilarMovies } from "@/lib/sources/tmdb";
import { idFromSlug } from "@/lib/utils";

export const revalidate = 60;

export default async function WatchMoviePage({ params }: { params: { slug: string } }) {
  if (!hasTmdb) notFound();
  const id = idFromSlug(params.slug);
  const [m, recommended, similar] = await Promise.all([getMovie(id), getRecommendedMovies(id), getSimilarMovies(id)]);
  if (!m) notFound();
  const title = displayTitle(m);
  const related = (recommended.length ? recommended : similar).slice(0, 12);

  return (
    <div className="wrap py-6">
      <nav className="mb-3 text-sm text-mute"><Link href="/movies" className="hover:text-ink">Movies</Link> / <Link href={`/movie/${m.slug}`} className="hover:text-ink">{title}</Link></nav>
      <h1 className="mb-4 text-xl font-bold">{title}</h1>
      <Player kind="movie" ids={{ tmdbId: m.tmdbId ?? m.id, id: m.id }} title={title} poster={m.poster} backdrop={m.banner} progressKey={`movie:${m.id}`} saveHref={`/movie/${m.slug}/watch`} />

      <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
        <div className="aspect-[2/3] overflow-hidden rounded poster-shimmer ring-1 ring-line">
          {m.poster && <img src={m.poster} alt={title} className="h-full w-full object-cover" />}
        </div>
        <div>
          <span className="chip">Movie</span>
          <h2 className="mt-3 text-2xl font-extrabold">{title}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-soft">
            {m.score != null && <span className="font-bold text-gold">★ {m.score.toFixed(1)}</span>}
            {m.year && <span>{m.year}</span>}
            {m.durationMin != null && <span className="chip">{m.durationMin} min</span>}
            {m.genres.slice(0, 4).map((g) => <span key={g} className="chip">{g}</span>)}
          </div>
          {m.description && <p className="mt-4 max-w-3xl text-sm leading-relaxed text-soft line-clamp-5">{m.description}</p>}
          <div className="mt-4"><Link href={`/movie/${m.slug}`} className="btn-soft">Full details</Link></div>
        </div>
      </div>

      {related.length > 0 && <SectionRow title="Related movies" items={related} />}
    </div>
  );
}
