import Link from "next/link";
import { MediaGrid } from "@/components/media/MediaCard";
import type { Media } from "@/lib/models/media";

export function ListPage({
  title,
  subtitle,
  items,
  emptyMessage,
  page,
  prevHref,
  nextHref,
}: {
  title: string;
  subtitle?: string;
  items: Media[];
  emptyMessage?: string;
  page?: number;
  prevHref?: string | null;
  nextHref?: string | null;
}) {
  return (
    <div className="wrap py-8">
      <h1 className="section-title mb-1 text-2xl">{title}</h1>
      {subtitle && <p className="mb-6 text-sm text-mute">{subtitle}</p>}
      {items.length ? <MediaGrid items={items} /> : <p className="rounded border border-line bg-panel p-8 text-center text-mute">{emptyMessage || "Nothing here yet."}</p>}
      {(prevHref || nextHref) && (
        <div className="mt-8 flex items-center justify-center gap-3">
          {prevHref ? <Link href={prevHref} className="btn-soft">← Previous</Link> : <span className="btn-soft pointer-events-none opacity-40">← Previous</span>}
          {page ? <span className="text-sm text-mute">Page {page}</span> : null}
          {nextHref ? <Link href={nextHref} className="btn-soft">Next →</Link> : <span className="btn-soft pointer-events-none opacity-40">Next →</span>}
        </div>
      )}
    </div>
  );
}

export function TmdbNeeded({ what }: { what: string }) {
  return (
    <div className="wrap py-8">
      <h1 className="section-title mb-3 text-2xl">{what}</h1>
      <div className="rounded border border-warn/40 bg-warn/10 p-6 text-sm text-soft">
        <b className="text-warn">TMDB API key required.</b> Set <code className="rounded bg-panel-2 px-1">TMDB_API_KEY</code> in <code className="rounded bg-panel-2 px-1">.env.local</code> (free at{" "}
        <a className="text-accent underline" href="https://www.themoviedb.org/settings/api" target="_blank" rel="noreferrer">themoviedb.org</a>) and restart.
      </div>
    </div>
  );
}
