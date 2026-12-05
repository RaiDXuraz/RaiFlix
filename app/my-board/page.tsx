"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { MediaGrid } from "@/components/media/MediaCard";
import { readLocal } from "@/lib/utils";
import type { Media } from "@/lib/models/media";

interface StoredItem { key: string; media: Media; addedAt: number; }
interface ContinueRec { key: string; kind: string; title: string; poster?: string | null; episode?: number; season?: number; currentTime: number; duration: number; updatedAt: number; href?: string; }

const LIST_KEY = "ms.mylist";
const FAV_KEY = "ms.favorites";
const CONTINUE_KEY = "ms.continue";

export default function MyBoardPage() {
  const [list, setList] = useState<StoredItem[]>([]);
  const [favs, setFavs] = useState<StoredItem[]>([]);
  const [cont, setCont] = useState<ContinueRec[]>([]);

  useEffect(() => {
    setList(readLocal<StoredItem[]>(LIST_KEY, []));
    setFavs(readLocal<StoredItem[]>(FAV_KEY, []));
    setCont(readLocal<ContinueRec[]>(CONTINUE_KEY, []).sort((a, b) => b.updatedAt - a.updatedAt));
  }, []);

  return (
    <div className="wrap py-8">
      <h1 className="section-title mb-6 text-2xl">My Anime <span className="text-mute">(saved on this device, no account)</span></h1>

      <section className="mb-10">
        <h2 className="section-title mb-3">Continue watching</h2>
        {cont.length ? (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {cont.map((r) => {
              const pct = r.duration ? Math.min(100, Math.round((r.currentTime / r.duration) * 100)) : 0;
              return (
                <Link key={r.key} href={r.href || "/"} className="card flex gap-3 p-2 hover:-translate-y-1">
                  <div className="h-20 w-14 shrink-0 overflow-hidden rounded poster-shimmer">{r.poster && <img src={r.poster} alt="" className="h-full w-full object-cover" />}</div>
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-1 text-sm font-semibold">{r.title}</div>
                    <div className="text-xs text-mute">{r.season ? `S${r.season} ` : ""}{r.episode ? `E${r.episode} ` : ""}{fmt(r.currentTime)} / {fmt(r.duration)}</div>
                    <div className="mt-1 h-1.5 w-full rounded bg-panel-3"><div className="h-full rounded bg-accent" style={{ width: `${pct}%` }} /></div>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : <p className="rounded border border-line bg-panel p-6 text-sm text-mute">Nothing in progress. Start watching something!</p>}
      </section>

      <section className="mb-10">
        <h2 className="section-title mb-3">My list</h2>
        {list.length ? <MediaGrid items={list.map((x) => x.media)} /> : <p className="rounded border border-line bg-panel p-6 text-sm text-mute">No saved titles yet.</p>}
      </section>

      <section>
        <h2 className="section-title mb-3">Favorites</h2>
        {favs.length ? <MediaGrid items={favs.map((x) => x.media)} /> : <p className="rounded border border-line bg-panel p-6 text-sm text-mute">No favorites yet.</p>}
      </section>
    </div>
  );
}

function fmt(s: number): string {
  s = Math.floor(s || 0); const m = Math.floor(s / 60); const sec = s % 60; return `${m}:${String(sec).padStart(2, "0")}`;
}
