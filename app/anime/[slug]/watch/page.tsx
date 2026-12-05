import Link from "next/link";
import { notFound } from "next/navigation";
import { Player } from "@/components/player/Player";
import { displayTitle, mediaHref, type MediaDetails } from "@/lib/models/media";
import { getAnimeById } from "@/lib/sources/anilist";
import { idFromSlug } from "@/lib/utils";

export const revalidate = 60;

export default async function WatchAnimePage({ params, searchParams }: { params: { slug: string }; searchParams: { episode?: string } }) {
  const m: MediaDetails | null = await getAnimeById(idFromSlug(params.slug));
  if (!m) notFound();

  const total = m.episodesList?.[m.episodesList.length - 1]?.number ?? 0;
  const episode = Math.max(1, Math.min(Number(searchParams.episode || 1) || 1, total || 9999));
  const title = displayTitle(m);
  const episodes = m.episodesList?.length ? m.episodesList.map((e) => e.number) : Array.from({ length: total }, (_, i) => i + 1);
  const next = episodes.includes(episode + 1) ? episode + 1 : null;

  return (
    <div className="wrap py-6">
      <nav className="mb-3 text-sm text-mute">
        <Link href="/" className="hover:text-ink">Home</Link> / <Link href={mediaHref(m)} className="hover:text-ink">{title}</Link> / <span>Episode {episode}</span>
      </nav>
      <h1 className="mb-4 text-xl font-bold">{title} — Episode {episode}</h1>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div>
          <Player
            kind="anime"
            ids={{ anilistId: m.id, malId: m.idMal ?? undefined, idSource: "ani" }}
            title={`${title} — Episode ${episode}`}
            episode={episode}
            poster={m.poster}
            backdrop={m.banner}
            audioDefault="japanese"
            progressKey={`anime:${m.id}:${episode}`}
            nextHref={next ? `${mediaHref(m)}/watch?episode=${next}` : undefined}
            saveHref={`${mediaHref(m)}/watch?episode=${episode}`}
          />
        </div>

        <aside className="rounded border border-line bg-panel p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="section-title">Episodes {total || ""}</h2>
          </div>
          <div className="max-h-[520px] overflow-auto">
            <div className="grid grid-cols-4 gap-1.5">
              {episodes.map((n) => (
                <Link key={n} href={`${mediaHref(m)}/watch?episode=${n}`} className={`grid aspect-square place-items-center rounded text-sm font-semibold ${n === episode ? "bg-accent text-[#fff]" : "bg-panel-2 hover:bg-panel-3"}`}>{n}</Link>
              ))}
            </div>
            {!episodes.length && <p className="text-sm text-mute">No episode list.</p>}
          </div>
        </aside>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
        {episode > 1 && <Link href={`${mediaHref(m)}/watch?episode=${episode - 1}`} className="btn-soft">← Prev</Link>}
        {next && <Link href={`${mediaHref(m)}/watch?episode=${next}`} className="btn-soft">Next →</Link>}
        <Link href={mediaHref(m)} className="btn-soft">Details</Link>
      </div>
      <div className="mt-5 rounded border border-line bg-panel p-4 text-sm text-soft">
        {m.nextAiring ? (
          <p>Episode {m.nextAiring.episode} releases on <time dateTime={new Date(m.nextAiring.airingAt * 1000).toISOString()}>{new Date(m.nextAiring.airingAt * 1000).toLocaleString("en-US", { timeZone: "UTC", dateStyle: "long", timeStyle: "short" })} UTC</time>.</p>
        ) : (
          <p>{m.status === "FINISHED" ? "This season is complete." : "The next episode release date has not been announced."}</p>
        )}
      </div>
    </div>
  );
}
