"use client";

import Link from "next/link";
import { useSection } from "@/components/layout/SiteMode";
import type { Section } from "@/lib/section";

const TABS: { id: Section; label: string; href: string }[] = [
  { id: "anime", label: "Anime", href: "/" },
  { id: "movies", label: "Movies & TV", href: "/movies" },
];

// Site-wide section switch. Always takes you to that section's home page.
export function SectionTabs() {
  const { section, setSection } = useSection();

  return (
    <div className="border-b border-line bg-bg">
      <div className="wrap flex justify-center py-2.5">
        <nav aria-label="Sections" className="inline-flex rounded-full border border-line bg-panel p-1">
          {TABS.map((tab) => {
            const selected = section === tab.id;
            return (
              <Link
                key={tab.id}
                href={tab.href}
                onClick={() => setSection(tab.id)}
                aria-current={selected ? "page" : undefined}
                className={`rounded-full px-5 py-1.5 text-sm font-bold transition sm:px-6 ${
                  selected ? "bg-accent text-white" : "text-soft hover:bg-panel-2 hover:text-ink"
                }`}
              >
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
