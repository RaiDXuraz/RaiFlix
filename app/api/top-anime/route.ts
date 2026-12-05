import { NextResponse } from "next/server";
import type { Media } from "@/lib/models/media";

const decode = (s: string) => s.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&quot;/g, '"').replace(/&#x27;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

export async function GET() {
  try {
    const res = await fetch("https://anikototv.bz/home", {
      next: { revalidate: 300 }, signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) throw new Error("Rankings unavailable");
    const html = await res.text();
    const start = html.indexOf('id="top-anime"');
    if (start < 0) throw new Error("Rankings missing");
    const section = html.slice(start).split("</section>")[0];
    const rankings: Record<string, Media[]> = {};
    for (const period of ["day", "week", "month"]) {
      const marker = new RegExp(`<div class="tab-content" data-name="${period}"[^>]*>`);
      const content = section.split(marker)[1]?.split('<div class="tab-content"')[0] || "";
      const rows = [...content.matchAll(/<a class="item (?:lead|row) rank\d+"[^>]*>([\s\S]*?)<\/a>/g)];
      rankings[period] = rows.map(([_, row], index) => {
        const title = decode(row.match(/class="name d-title"[^>]*>([^<]*)</)?.[1] || "");
        const poster = row.match(/<img src="([^"]+)"/)?.[1];
        const count = (type: string) => Number(row.match(new RegExp(`ep-status ${type}"><span>\\s*(\\d+)`))?.[1]) || null;
        return {
          id: `ranking-${period}-${index}`, source: "anilist", kind: "anime",
          slug: "", title: { en: title, romaji: decode(row.match(/class="name d-title" data-jp="([^"]*)"/)?.[1] || "") }, genres: [], poster,
          format: row.match(/class="dot">([^<]+)</)?.[1],
          subCount: count("sub"), dubCount: count("dub"),
        } satisfies Media;
      }).filter((m) => m.title.en).slice(0, 10);
      if (!rankings[period].length) throw new Error("Rankings missing");
    }
    return NextResponse.json(rankings, { headers: { "Cache-Control": "public, max-age=300" } });
  } catch {
    return NextResponse.json({ error: "Top anime rankings are temporarily unavailable." }, { status: 502 });
  }
}
