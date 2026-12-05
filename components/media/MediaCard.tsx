import Link from "next/link";
import { displayTitle, kindLabel, mediaHref, type Media } from "@/lib/models/media";

export function MediaCard({ media, pref = "en", compact = false }: { media: Media; pref?: "en" | "jp"; compact?: boolean }) {
  const title = displayTitle(media, pref);
  const altTitle = pref === "en" ? media.title.jp || media.title.romaji : media.title.en;
  const sub = media.subCount ?? null;
  const dub = media.dubCount ?? null;
  const total = media.episodes ?? null;
  return (
    <Link href={mediaHref(media)} className={`group block w-full ${compact ? "w-[140px]" : ""}`}>
      <div className="relative aspect-[2/3] overflow-hidden rounded poster-shimmer ring-1 ring-line transition group-hover:-translate-y-1 group-hover:ring-accent">
        {media.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media.poster} alt={title} loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="grid h-full w-full place-items-center bg-panel-2 text-xs text-mute">No image</div>
        )}
        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-1 bg-gradient-to-t from-black/85 to-transparent p-1.5 pt-6">
          <span className="flex flex-wrap items-center gap-1">
            {sub != null && sub > 0 && <span className="ep-status sub">{sub}</span>}
            {dub != null && dub > 0 && <span className="ep-status dub">{dub}</span>}
            {(sub == null || sub === 0) && total != null && total > 0 && <span className="ep-status total">{total}</span>}
          </span>
          <span className="rounded-xs bg-black/65 px-1.5 py-0.5 text-[10px] font-bold text-white">{kindLabel(media.kind, media.format)}</span>
        </div>
      </div>
      <div className={`mt-2 ${compact ? "w-[140px]" : ""}`}>
        <div className="line-clamp-2 text-sm font-semibold leading-tight text-ink group-hover:text-accent" title={title}>{title}</div>
        {altTitle && <div className="line-clamp-1 text-xs text-mute">{altTitle}</div>}
      </div>
    </Link>
  );
}

export function MediaGrid({ items, pref }: { items: Media[]; pref?: "en" | "jp" }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
      {items.map((m) => <MediaCard key={`${m.source}-${m.kind}-${m.id}`} media={m} pref={pref} />)}
    </div>
  );
}

export function CardSkeleton() {
  return (
    <div className="w-full">
      <div className="skeleton aspect-[2/3] w-full" />
      <div className="skeleton mt-2 h-4 w-3/4" />
      <div className="skeleton mt-1 h-3 w-1/2" />
    </div>
  );
}
