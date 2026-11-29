import Link from "next/link";
import { MediaCard } from "@/components/media/MediaCard";
import type { Media } from "@/lib/models/media";

export function SectionRow({ title, items, href, pref }: { title: string; items: Media[]; href?: string; pref?: "en" | "jp" }) {
  if (!items.length) return null;
  return (
    <section className="mt-10">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="section-title">{title}</h2>
        {href && <Link href={href} className="text-sm text-accent hover:underline">See all →</Link>}
      </div>
      <div className="hscroll">
        {items.map((m) => <div key={`${m.source}-${m.kind}-${m.id}`} className="w-[150px] sm:w-[170px]"><MediaCard media={m} pref={pref} /></div>)}
      </div>
    </section>
  );
}
