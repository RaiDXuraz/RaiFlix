"use client";

import Link from "next/link";
import { useState } from "react";
import { displayTitle, kindLabel, mediaHref, type Media } from "@/lib/models/media";

interface Tab { name: string; label: string; href?: string; items: Media[] }

// Anikoto ".top-tables": New Release / Newly Added / Just Completed
export function TopTables({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0]?.name);
  const cur = tabs.find((t) => t.name === active) || tabs[0];
  if (!tabs.length) return null;
  return (
    <section className="top-tables mb-3 mt-8">
      <div className="mb-3 flex flex-wrap gap-1 border-b border-line pb-2">
        {tabs.map((t) => (
          <button key={t.name} className={`rounded-sm px-3 py-1.5 text-sm font-semibold ${active === t.name ? "bg-accent text-white" : "text-soft hover:bg-panel-2"}`} onClick={() => setActive(t.name)}>{t.label}</button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-1.5">
        {cur.items.slice(0, 5).map((m) => (
          <Link key={`${m.source}-${m.id}`} href={mediaHref(m)} className="flex items-center gap-3 rounded p-2 hover:bg-panel-2">
            <span className="h-14 w-10 shrink-0 overflow-hidden rounded poster-shimmer">{m.poster && <img src={m.poster} alt="" className="h-full w-full object-cover" />}</span>
            <span className="min-w-0 flex-1">
              <span className="line-clamp-1 text-sm font-semibold text-ink">{displayTitle(m)}</span>
              <span className="mt-1 flex items-center gap-1.5 text-[11px] text-soft">
                {(m.subCount ?? 0) > 0 && <span className="ep-status sub">{m.subCount}</span>}
                {(m.dubCount ?? 0) > 0 && <span className="ep-status dub">{m.dubCount}</span>}
                <span className="rounded-xs bg-black/40 px-1.5 py-0.5">{kindLabel(m.kind, m.format)}</span>
                {m.year && <span>{m.year}</span>}
              </span>
            </span>
          </Link>
        ))}
      </div>
      {cur.href && <Link href={cur.href} className="mt-2 inline-block text-sm text-accent hover:underline">View more →</Link>}
    </section>
  );
}
