import Link from "next/link";
import { notFound } from "next/navigation";
import { Player } from "@/components/player/Player";
import { hasTmdb } from "@/lib/config";
import { displayTitle } from "@/lib/models/media";
import { getMovie } from "@/lib/sources/tmdb";
import { idFromSlug } from "@/lib/utils";

export const revalidate = 60;

export default async function WatchMoviePage({ params }: { params: { slug: string } }) {
  if (!hasTmdb) notFound();
  const m = await getMovie(idFromSlug(params.slug));
  if (!m) notFound();
  const title = displayTitle(m);

  return (
    <div className="wrap py-6">
      <nav className="mb-3 text-sm text-mute"><Link href="/" className="hover:text-ink">Home</Link> / <Link href={`/movie/${m.slug}`} className="hover:text-ink">{title}</Link></nav>
      <h1 className="mb-4 text-xl font-bold">{title}</h1>
      <Player kind="movie" ids={{ tmdbId: m.tmdbId ?? m.id, id: m.id }} title={title} poster={m.poster} backdrop={m.banner} progressKey={`movie:${m.id}`} saveHref={`/movie/${m.slug}/watch`} />
      <div className="mt-4"><Link href={`/movie/${m.slug}`} className="btn-soft">← Details</Link></div>
    </div>
  );
}
