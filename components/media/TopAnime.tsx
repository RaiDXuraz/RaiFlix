import Link from "next/link";
import { displayTitle, kindLabel, mediaHref, type Media } from "@/lib/models/media";

// Anikoto "#top-anime" sidebar: ranked list with a big #1 leader
export function TopAnime({ items, title = "Top anime" }: { items: Media[]; title?: string }) {
  const list = items.slice(0, 10);
  if (!list.length) return null;
  const [first, ...rest] = list;
  return (
    <section id="top-anime" className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="section-title">{title}</h2>
      </div>
      {/* #1 leader */}
      <Link href={mediaHref(first)} className="relative mb-2 block overflow-hidden rounded bg-panel-2 p-3">
        {first.banner || first.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={(first.banner || first.poster)!} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
        ) : null}
        <div className="relative z-10">
          <div className="text-xs font-bold text-accent">#1 Most popular</div>
          <div className="font-display mt-1 line-clamp-1 text-2xl text-ink">{displayTitle(first)}</div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-soft">
            {(first.subCount ?? 0) > 0 && <span className="ep-status sub">{first.subCount}</span>}
            {(first.dubCount ?? 0) > 0 && <span className="ep-status dub">{first.dubCount}</span>}
            <span className="rounded-xs bg-black/40 px-1.5 py-0.5">{kindLabel(first.kind, first.format)}</span>
          </div>
        </div>
      </Link>
      {/* ranked rows */}
      <ol className="space-y-1">
        {rest.map((m, i) => (
          <li key={`${m.source}-${m.id}`}>
            <Link href={mediaHref(m)} className="flex items-center gap-2.5 rounded p-1.5 hover:bg-panel-2">
              <span className="w-5 shrink-0 text-center text-sm font-bold text-mute">{i + 2}</span>
              <span className="h-12 w-9 shrink-0 overflow-hidden rounded bg-panel-2">{m.poster && <img src={m.poster} alt="" className="h-full w-full object-cover" />}</span>
              <span className="min-w-0 flex-1">
                <span className="line-clamp-1 text-sm font-semibold text-ink">{displayTitle(m)}</span>
                <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-soft">
                  {(m.subCount ?? 0) > 0 && <span className="ep-status sub">{m.subCount}</span>}
                  {(m.dubCount ?? 0) > 0 && <span className="ep-status dub">{m.dubCount}</span>}
                  <span>{kindLabel(m.kind, m.format)}</span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
