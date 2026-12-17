import Link from "next/link";
import { notFound } from "next/navigation";
import { Player } from "@/components/player/Player";
import { SectionRow } from "@/components/media/SectionRow";
import { displayTitle, mediaHref } from "@/lib/models/media";
import { getAnimeById } from "@/lib/sources/anilist";
import { idFromSlug } from "@/lib/utils";

export const revalidate = 60;

export default async function WatchAnimeMoviePage({ params }: { params: { slug: string } }) {
  const m = await getAnimeById(idFromSlug(params.slug));
  if (!m) notFound();
  const title = displayTitle(m);
  const related = (m.relations ?? []).slice(0, 12);

  return (
    <div className="wrap py-6">
      <nav className="mb-3 text-sm text-mute"><Link href="/" className="hover:text-ink">Home</Link> / <Link href={mediaHref(m)} className="hover:text-ink">{title}</Link></nav>
      <h1 className="mb-4 text-xl font-bold">{title}</h1>
      <Player
        kind="anime"
        ids={{ anilistId: m.id, malId: m.idMal ?? undefined, idSource: "ani" }}
        title={title}
        episode={1}
        poster={m.poster}
        backdrop={m.banner}
        audioDefault="japanese"
        progressKey={`anime-movie:${m.id}`}
        saveHref={`${mediaHref(m)}/watch`}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr]">
        <div className="aspect-[2/3] overflow-hidden rounded poster-shimmer ring-1 ring-line">
          {m.poster && <img src={m.poster} alt={title} className="h-full w-full object-cover" />}
        </div>
        <div>
          <span className="chip">{m.format || "Anime Movie"}</span>
          <h2 className="mt-3 text-2xl font-extrabold">{title}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-soft">
            {m.score != null && <span className="font-bold text-gold">★ {m.score.toFixed(1)}</span>}
            {m.year && <span>{m.year}</span>}
            {m.durationMin != null && <span className="chip">{m.durationMin} min</span>}
            {m.genres.slice(0, 4).map((g) => <Link key={g} href={`/genre/${g.toLowerCase().replace(/\s+/g, "-")}`} className="chip hover:border-accent">{g}</Link>)}
          </div>
          {m.description && <p className="mt-4 max-w-3xl text-sm leading-relaxed text-soft line-clamp-5">{m.description}</p>}
          <div className="mt-4"><Link href={mediaHref(m)} className="btn-soft">Full details</Link></div>
        </div>
      </div>

      {related.length > 0 && <SectionRow title="Related" items={related} />}
    </div>
  );
}
