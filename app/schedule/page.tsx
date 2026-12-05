import { displayTitle, kindLabel, mediaHref } from "@/lib/models/media";
import { getAiringSchedule } from "@/lib/sources/anilist";
import { formatDate, timeAgo } from "@/lib/utils";

export const revalidate = 120;
export const metadata = { title: "Schedule" };

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export default async function SchedulePage() {
  const now = Math.floor(Date.now() / 1000);
  const start = now - 24 * 3600;
  const end = now + 7 * 24 * 3600;
  const entries = await getAiringSchedule(start, end, 100);

  // group by day
  const groups = new Map<string, typeof entries>();
  for (const e of entries.sort((a, b) => a.airingAt - b.airingAt)) {
    const d = new Date(e.airingAt * 1000);
    const key = d.toDateString();
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(e);
  }

  return (
    <div className="wrap py-8">
      <h1 className="section-title mb-1 text-2xl">Airing schedule</h1>
      <p className="mb-6 text-sm text-mute">Anime episodes airing in the last 24h and next 7 days (times in your local timezone).</p>

      {entries.length === 0 && <p className="rounded border border-line bg-panel p-8 text-center text-mute">No schedule data.</p>}

      {[...groups.entries()].map(([day, list]) => {
        const d = new Date(list[0].airingAt * 1000);
        return (
          <section key={day} className="mb-8">
            <h2 className="section-title mb-3 border-b border-line pb-2">{DAYS[d.getDay()]} <span className="text-mute">{d.toLocaleDateString()}</span></h2>
            <div className="space-y-2">
              {list.map((e, i) => (
                <a key={`${e.media.id}-${e.episode}-${i}`} href={mediaHref(e.media)} className="flex items-center gap-3 rounded border border-line bg-panel p-2 hover:bg-panel-2">
                  <div className="w-16 shrink-0 rounded bg-panel-2 p-1 text-center text-xs font-bold text-accent">{new Date(e.airingAt * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                  <div className="h-12 w-9 shrink-0 overflow-hidden rounded poster-shimmer">{e.media.poster && <img src={e.media.poster} alt="" className="h-full w-full object-cover" />}</div>
                  <div className="min-w-0 flex-1">
                    <div className="line-clamp-1 text-sm font-semibold">{displayTitle(e.media)}</div>
                    <div className="text-xs text-mute">{kindLabel(e.media.kind, e.media.format)} · Episode {e.episode}</div>
                  </div>
                  <div className="shrink-0 text-xs text-accent">{timeAgo(e.airingAt)}</div>
                </a>
              ))}
            </div>
          </section>
        );
      })}
      <p className="text-xs text-mute">Source timestamps UTC; rendered as {formatDate(now)} local.</p>
    </div>
  );
}
