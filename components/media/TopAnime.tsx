"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { displayTitle, kindLabel, type Media } from "@/lib/models/media";

// Anikoto "#top-anime" sidebar: ranked list with a big #1 leader
export function TopAnime({ title = "Top anime" }: { title?: string }) {
  const [period, setPeriod] = useState<"day" | "week" | "month">("day");
  const [rankings, setRankings] = useState<Record<string, Media[]> | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/top-anime", { signal: controller.signal }).then(async (res) => {
      if (!res.ok) throw new Error("Unavailable");
      const data = await res.json();
      if (!controller.signal.aborted) setRankings(data);
    }).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);
  const list = rankings?.[period] || [];
  const href = (m: Media) => `/top-anime/watch?${new URLSearchParams({
    title: displayTitle(m), ...(m.title.romaji ? { alternate: m.title.romaji } : {}),
  })}`;
  const tabs = <div className="flex gap-1" aria-label="Ranking period">
    {(["day", "week", "month"] as const).map((p) => <button key={p} aria-pressed={period === p} onClick={() => setPeriod(p)} className={`rounded px-2 py-1 text-xs capitalize ${period === p ? "bg-accent text-white" : "text-mute hover:bg-panel-2"}`}>{p}</button>)}
  </div>;
  if (!list.length) return <section id="top-anime" className="card p-4"><h2 className="section-title mb-3">{title}</h2>{tabs}<p role="status" className="mt-3 text-sm text-mute">{failed ? "Rankings temporarily unavailable." : "Loading rankings..."}</p></section>;
  const [first, ...rest] = list;
  return (
    <section id="top-anime" className="card p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="section-title">{title}</h2>
        {tabs}
      </div>
      {/* #1 leader */}
      <Link prefetch={false} href={href(first)} className="relative mb-2 block overflow-hidden rounded bg-panel-2 p-3">
        {first.banner || first.poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={(first.banner || first.poster)!} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-25" />
        ) : null}
        <div className="relative z-10">
          <div className="text-xs font-bold text-accent">#1 Most watched</div>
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
            <Link prefetch={false} href={href(m)} className="flex items-center gap-2.5 rounded p-1.5 hover:bg-panel-2">
              <span className="w-5 shrink-0 text-center text-sm font-bold text-mute">{i + 2}</span>
              <span className="h-12 w-9 shrink-0 overflow-hidden rounded poster-shimmer">{m.poster && <img src={m.poster} alt="" className="h-full w-full object-cover" />}</span>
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
