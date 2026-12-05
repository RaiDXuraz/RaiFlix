import Link from "next/link";
import { notFound } from "next/navigation";
import { Player } from "@/components/player/Player";
import { displayTitle, mediaHref } from "@/lib/models/media";
import { getAnimeById } from "@/lib/sources/anilist";
import { idFromSlug } from "@/lib/utils";

export const revalidate = 60;

export default async function WatchAnimeMoviePage({ params }: { params: { slug: string } }) {
  const m = await getAnimeById(idFromSlug(params.slug));
  if (!m) notFound();
  const title = displayTitle(m);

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
      <div className="mt-4"><Link href={mediaHref(m)} className="btn-soft">← Details</Link></div>
    </div>
  );
}
