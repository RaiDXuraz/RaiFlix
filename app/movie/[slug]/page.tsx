import Link from "next/link";
import { notFound } from "next/navigation";
import { hasTmdb } from "@/lib/config";
import { displayTitle, kindLabel } from "@/lib/models/media";
import { getMovie } from "@/lib/sources/tmdb";
import { idFromSlug } from "@/lib/utils";

export const revalidate = 300;

export default async function MovieDetailsPage({ params }: { params: { slug: string } }) {
  if (!hasTmdb) notFound();
  const m = await getMovie(idFromSlug(params.slug));
  if (!m) notFound();
  const title = displayTitle(m);

  return (
    <div className="wrap py-6">
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <div className="aspect-[2/3] overflow-hidden rounded poster-shimmer ring-1 ring-line">{m.poster && <img src={m.poster} alt={title} className="h-full w-full object-cover" />}</div>
        <div>
          <span className="chip">{kindLabel(m.kind)}</span>
          <h1 className="mt-3 text-3xl font-extrabold">{title}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2 text-sm text-soft">
            {m.score != null && <span className="font-bold text-gold">★ {m.score.toFixed(1)}</span>}
            {m.year && <span>{m.year}</span>}
            {m.durationMin != null && <span className="chip">{m.durationMin} min</span>}
            {m.genres.map((g) => <span key={g} className="chip">{g}</span>)}
          </div>
          {m.description && <p className="mt-4 max-w-3xl text-sm leading-relaxed text-soft">{m.description}</p>}
          <div className="mt-5"><Link href={`/movie/${m.slug}/watch`} className="btn">▶ Watch now</Link></div>
        </div>
      </div>
    </div>
  );
}
