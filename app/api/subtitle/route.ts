import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Convert SubRip (.srt) to WebVTT so browsers can render it in <track>. */
function srtToVtt(input: string): string {
  const body = input
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    // strip BOM
    .replace(/^\uFEFF/, "")
    // SRT uses comma as the ms separator; VTT uses a dot
    .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, "$1.$2")
    // drop numeric cue indices on their own line
    .replace(/^\d+\s*$/gm, "")
    // remove SRT-only tags that break VTT rendering
    .replace(/<\/?font[^>]*>/gi, "")
    .trim();
  return `WEBVTT\n\n${body}\n`;
}

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("url");
  if (!raw) return NextResponse.json({ error: "missing url" }, { status: 400 });

  let target: string;
  try {
    const base = (process.env.ANIFLOW_BASE_URL || "https://api.aniflow.cc").replace(/\/+$/, "");
    // accept absolute URLs and Aniflow-relative paths (/api/proxy/...)
    const abs = raw.startsWith("/") ? `${base}${raw}` : raw;
    target = new URL(abs).toString();
  } catch {
    return NextResponse.json({ error: "invalid url" }, { status: 400 });
  }

  try {
    const res = await fetch(target, {
      headers: { accept: "text/vtt, text/plain, */*" },
      next: { revalidate: 300 },
    });
    if (!res.ok) return NextResponse.json({ error: `upstream ${res.status}` }, { status: 502 });
    let text: string;
    // read raw bytes and decode; prefer UTF-8, fall back to Windows-1252 for legacy subtitle files
    const buf = Buffer.from(await res.arrayBuffer());
    try {
      text = new TextDecoder("utf-8", { fatal: true }).decode(buf);
    } catch {
      text = new TextDecoder("windows-1252").decode(buf);
    }

    // Normalize to WebVTT.
    const startsVtt = /^\uFEFF?WEBVTT/.test(text.trimStart());
    if (!startsVtt) text = srtToVtt(text);

    return new NextResponse(text, {
      headers: {
        "Content-Type": "text/vtt; charset=utf-8",
        "Cache-Control": "public, max-age=300",
        // same-origin serving removes CORS issues for <track>
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "fetch failed" }, { status: 502 });
  }
}
