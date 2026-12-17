import Link from "next/link";
import { notFound } from "next/navigation";
import { Player } from "@/components/player/Player";
import { SectionRow } from "@/components/media/SectionRow";
import { hasTmdb } from "@/lib/config";
import { displayTitle } from "@/lib/models/media";
import { getTV, getTVSeason, getRecommendedTV, getSimilarTV } from "@/lib/sources/tmdb";
import { idFromSlug } from "@/lib/utils";
import { SeasonSelect } from "@/components/series/SeasonSelect";

export const revalidate = 60;

export default async function WatchSeriesPage({ params, searchParams }: { params: { slug: string }; searchParams: { season?: string; episode?: string } }) {
  if (!hasTmdb) notFound();
  const id = idFromSlug(params.slug);
  const season = Math.max(1, Number(searchParams.season || 1) || 1);
  const [m, recommended, similar, episodes] = await Promise.all([getTV(id), getRecommendedTV(id), getSimilarTV(id), getTVSeason(id, season)]);
  if (!m) notFound();
  const title = displayTitle(m);

  const episode = Math.max(1, Number(searchParams.episode || 1) || 1);
  const seasons = m.seasons ?? [];
  const currentSeasonEpCount = episodes.length || seasons.find((s) => s.number === season)?.episodeCount || 0;
  const nextEp = episode + 1 <= currentSeasonEpCount ? { season, episode: episode + 1 } : (seasons.find((s) => s.number === season + 1) ? { season: season + 1, episode: 1 } : null);
  const related = (recommended.length ? recommended : similar).slice(0, 12);

  return (
    <div className="wrap py-6">
      <nav className="mb-3 text-sm text-mute"><Link href="/movies" className="hover:text-ink">Movies & TV</Link> / <Link href={`/series/${m.slug}`} className="hover:text-ink">{title}</Link> / <span>S{season}E{episode}</span></nav>
      <h1 className="mb-4 text-xl font-bold">{title} — Season {season} Episode {episode}</h1>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          <Player
            kind="tv"
            ids={{ tmdbId: m.tmdbId ?? m.id, id: m.id }}
            title={`${title} S${season}E${episode}`}
            season={season}
            episode={episode}
            poster={m.poster}
            backdrop={m.banner}
            progressKey={`tv:${m.id}:${season}:${episode}`}
            nextHref={nextEp ? `/series/${m.slug}/watch?season=${nextEp.season}&episode=${nextEp.episode}` : undefined}
            saveHref={`/series/${m.slug}/watch?season=${season}&episode=${episode}`}
          />
        </div>
        <aside className="rounded border border-line bg-panel p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="section-title">Episodes</h2>
            {seasons.length > 1 && <SeasonSelect value={season} seasons={seasons.map((s) => ({ number: s.number, name: s.name }))} basePath={`/series/${m.slug}/watch`} />}
          </div>
          <div className="max-h-[520px] space-y-1 overflow-auto">
            {episodes.map((e) => (
              <Link key={e.number} href={`/series/${m.slug}/watch?season=${season}&episode=${e.number}`} className={`block rounded p-2 text-sm ${e.number === episode ? "bg-accent text-[#fff] font-semibold" : "hover:bg-panel-2"}`}>
                <div className="font-semibold">E{e.number}{e.title ? ` — ${e.title}` : ""}</div>
              </Link>
            ))}
            {!episodes.length && <p className="text-sm text-mute">No episode data.</p>}
          </div>
        </aside>
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-sm">
        {nextEp && <Link href={`/series/${m.slug}/watch?season=${nextEp.season}&episode=${nextEp.episode}`} className="btn-soft">Next →</Link>}
        <Link href={`/series/${m.slug}`} className="btn-soft">Full details</Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
        <div className="aspect-[2/3] overflow-hidden rounded poster-shimmer ring-1 ring-line">
          {m.poster && <img src={m.poster} alt={title} className="h-full w-full object-cover" />}
        </div>
        <div>
          <span className="chip">TV series</span>
          <h2 className="mt-3 text-2xl font-extrabold">{title}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-soft">
            {m.score != null && <span className="font-bold text-gold">★ {m.score.toFixed(1)}</span>}
            {m.year && <span>{m.year}</span>}
            {m.seasonsCount != null && <span className="chip">{m.seasonsCount} seasons</span>}
            {m.genres.slice(0, 4).map((g) => <span key={g} className="chip">{g}</span>)}
          </div>
          {m.description && <p className="mt-4 max-w-3xl text-sm leading-relaxed text-soft line-clamp-5">{m.description}</p>}
          <div className="mt-4"><Link href={`/series/${m.slug}`} className="btn-soft">Full details</Link></div>
        </div>
      </div>

      {related.length > 0 && <SectionRow title="Related series" items={related} />}
    </div>
  );
}
