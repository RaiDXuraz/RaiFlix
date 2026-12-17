"use client";

import Link from "next/link";
import { SITE_NAME } from "@/lib/config";
import { useSection } from "@/components/layout/SiteMode";

export function Footer() {
  const { section } = useSection();
  const isMovies = section === "movies";

  const watch = isMovies
    ? [
        { href: "/movies/popular", label: "Popular movies" },
        { href: "/movies/trending", label: "Trending movies" },
        { href: "/series", label: "TV series" },
        { href: "/movies/now-playing", label: "In theatres" },
      ]
    : [
        { href: "/anime", label: "Anime series" },
        { href: "/anime-movies", label: "Anime movies" },
        { href: "/trending", label: "Trending" },
        { href: "/top-airing", label: "Top airing" },
      ];

  const browse = isMovies
    ? [
        { href: "/movies/top-rated", label: "Top rated movies" },
        { href: "/series/trending", label: "Trending series" },
        { href: "/series/top-rated", label: "Top rated series" },
        { href: "/movies/search", label: "Search movies & TV" },
      ]
    : [
        { href: "/schedule", label: "Schedule" },
        { href: "/az-list", label: "A–Z list" },
        { href: "/most-popular", label: "Most popular" },
        { href: "/most-favorite", label: "Most favorited" },
      ];

  return (
    <footer className="mt-16 border-t border-line bg-panel/40">
      <div className="wrap py-10 text-sm text-soft">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="mb-2 flex items-center gap-2 font-extrabold text-ink">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/raiflix-logo.png" alt="RaiFlix" className="h-8 w-auto" />
            </div>
            <p className="text-mute">
              {isMovies
                ? "Movies and TV series, streaming powered by third-party sources."
                : "Anime, streaming powered by third-party sources."}
            </p>
          </div>
          <div>
            <h3 className="mb-2 font-bold text-ink">Watch</h3>
            <ul className="space-y-1">
              {watch.map((link) => (
                <li key={link.href}><Link href={link.href} className="hover:text-ink">{link.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-bold text-ink">Browse</h3>
            <ul className="space-y-1">
              {browse.map((link) => (
                <li key={link.href}><Link href={link.href} className="hover:text-ink">{link.label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-bold text-ink">You</h3>
            <ul className="space-y-1">
              <li><Link href="/my-board" className="hover:text-ink">My list</Link></li>
              <li><Link href="/settings" className="hover:text-ink">Settings</Link></li>
              <li><Link href="/dmca" className="hover:text-ink">DMCA / contact</Link></li>
            </ul>
          </div>
        </div>
        <p className="mt-8 text-mute">© {new Date().getFullYear()} {SITE_NAME}. This site does not host any video; all streams are resolved at request time from public third-party sources. Copyright remains with the rights holders.</p>
      </div>
    </footer>
  );
}
