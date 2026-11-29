import Link from "next/link";
import { notFound } from "next/navigation";
import { displayTitle, kindLabel, watchHref, type MediaDetails } from "@/lib/models/media";
import { getAnimeById } from "@/lib/sources/anilist";
import { idFromSlug } from "@/lib/utils";
import { AddToList } from "@/components/media/AddToList";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const m = await getAnimeById(idFromSlug(params.slug));
  return m ? { title: displayTitle(m), description: m.description ?? undefined } : {};
}

export default async function AnimeDetailsPage({ params }: { params: { slug: string } }) {
  const m: MediaDetails | null = await getAnimeById(idFromSlug(params.slug));
  if (!m) notFound();
  return <DetailsView m={m} />;
}

export function DetailsView({ m }: { m: MediaDetails }) {
  const title = displayTitle(m);
  const alt = m.title.jp || m.title.romaji;
  const isMovie = m.kind === "anime-movie" || m.format === "MOVIE";
  return (
    <div>
      {/* hero */}
      <div className="relative">
        <div className="absolute inset-0 h-72 overflow-hidden" aria-hidden>
          {m.banner && <img src={m.banner} alt="" className="h-full w-full object-cover opacity-30" />}
          <div className="absolute inset-0 bg-gradient-to-t from-bg to-transparent" />
        </div>
        <div className="wrap relative pt-24">
          <div className="grid gap-6 md:grid-cols-[220px_1fr]">
            <div className="aspect-[2/3] overflow-hidden rounded bg-panel-2 ring-1 ring-line">
              {m.poster && <img src={m.poster} alt={title} className="h-full w-full object-cover" />}
            </div>
            <div>
              <span className="chip">{kindLabel(m.kind, m.format)}</span>
              <h1 className="mt-3 text-3xl font-extrabold leading-tight">{title}</h1>
              {alt && <p className="mt-1 text-mute">{alt}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-soft">
                {m.score != null && <span className="font-bold text-gold">★ {m.score.toFixed(1)}</span>}
                {m.year && <span>{m.year}</span>}
                {m.format && <span className="chip">{m.format}</span>}
                {m.status && <span className="chip">{m.status.replace(/_/g, " ")}</span>}
                {m.episodes != null && <span className="chip">{m.episodes} eps</span>}
                {m.durationMin != null && <span className="chip">{m.durationMin} min</span>}
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {m.genres.map((g) => <Link key={g} href={`/genre/${g.toLowerCase().replace(/\s+/g, "-")}`} className="chip hover:border-accent">{g}</Link>)}
              </div>
              {(m.studios?.length ?? 0) > 0 && <p className="mt-3 text-sm text-mute">Studio: {m.studios!.join(", ")}</p>}
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href={watchHref(m)} className="btn">▶ Watch {isMovie ? "now" : "episode 1"}</Link>
                <AddToList media={m} />
              </div>
              {m.nextAiring && (
                <p className="mt-3 text-sm text-accent">Next episode {m.nextAiring.episode} airs {new Date(m.nextAiring.airingAt * 1000).toLocaleString()}</p>
              )}
            </div>
          </div>

          {m.description && <p className="mt-6 max-w-3xl whitespace-pre-line text-sm leading-relaxed text-soft">{m.description}</p>}

          {/* episodes */}
          {!isMovie && (
            <section className="mt-8">
              <h2 className="section-title mb-3">Episodes {m.episodes ?? ""}</h2>
              {m.episodesList && m.episodesList.length ? (
                <div className="grid max-h-96 grid-cols-4 gap-2 overflow-auto sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
                  {m.episodesList.map((e) => (
                    <Link key={e.number} href={watchHref(m, e.number)} title={e.title ?? `Episode ${e.number}`} className="grid aspect-square place-items-center rounded bg-panel-2 text-sm font-semibold hover:bg-accent hover:text-[#fff]">
                      {e.number}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-mute">Episode list unavailable.{m.episodes ? ` ${m.episodes} episodes.` : ""}</p>
              )}
            </section>
          )}

          {/* relations */}
          {(m.relations?.length ?? 0) > 0 && (
            <section className="mt-8">
              <h2 className="section-title mb-3">Related</h2>
              <div className="hscroll">
                {m.relations!.slice(0, 12).map((r) => (
                  <Link key={`${r.source}-${r.id}`} href={r.kind === "anime-movie" ? `/anime-movie/${r.slug}` : `/anime/${r.slug}`} className="w-[150px]">
                    <div className="aspect-[2/3] overflow-hidden rounded bg-panel-2">{r.poster && <img src={r.poster} alt="" className="h-full w-full object-cover" />}</div>
                    <div className="mt-1 line-clamp-2 text-sm">{displayTitle(r)}</div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
