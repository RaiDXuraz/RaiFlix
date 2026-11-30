"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SITE_NAME } from "@/lib/config";

const GENRES = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Sci-Fi",
  "Romance",
  "Mystery",
  "Thriller",
  "Horror",
  "Slice of Life",
  "Supernatural",
  "Sports",
  "Mecha",
  "Music",
  "Psychological",
  "Isekai",
];

export function Header() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [browseOpen, setBrowseOpen] = useState(false);
  const browseRef = useRef<HTMLDetailsElement>(null);
  const mobileRef = useRef<HTMLElement>(null);
  const router = useRouter();

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;

      if (browseOpen && browseRef.current && !browseRef.current.contains(target)) {
        setBrowseOpen(false);
      }

      if (
        open &&
        mobileRef.current &&
        !mobileRef.current.contains(target) &&
        !(target instanceof Element && target.closest('[aria-label="Open menu"]'))
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setBrowseOpen(false);
        setOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [browseOpen, open]);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) router.push(`/search?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur">
      <div className="wrap flex h-16 items-center gap-3">
        <button
          aria-label="Open menu"
          className="rounded-sm p-2 hover:bg-panel-2 md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          ☰
        </button>
        <Link
          href="/"
          className="flex items-center gap-2 font-extrabold tracking-tight"
        >
          <span className="grid h-8 w-8 place-items-center rounded bg-accent text-[#fff]">
            RF
          </span>
          <span className="hidden sm:inline">{SITE_NAME}</span>
        </Link>

        <nav
          className="ml-2 hidden items-center gap-1 md:flex"
          aria-label="Main"
        >
          <Link
            href="/"
            className="rounded-sm px-3 py-2 text-sm text-soft hover:bg-panel-2 hover:text-ink"
          >
            Home
          </Link>
          <details ref={browseRef} className="group relative" open={browseOpen}>
            <summary
              className="cursor-pointer list-none rounded-sm px-3 py-2 text-sm text-soft hover:bg-panel-2 hover:text-ink"
              onClick={(event) => {
                event.preventDefault();
                setBrowseOpen((value) => !value);
              }}
            >
              Browse ▾
            </summary>
            <div
              className="absolute left-0 top-full z-50 mt-1 w-[560px] rounded bg-panel p-4 shadow-xl ring-1 ring-line"
              onClick={(event) => {
                if ((event.target as Element).closest("a")) setBrowseOpen(false);
              }}
            >
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <h3 className="mb-2 text-xs font-bold uppercase text-mute">
                    Anime
                  </h3>
                  <div className="flex flex-col gap-1 text-sm">
                    <Link
                      href="/anime"
                      className="rounded px-2 py-1 hover:bg-panel-2"
                    >
                      Anime series
                    </Link>
                    <Link
                      href="/anime-movies"
                      className="rounded px-2 py-1 hover:bg-panel-2"
                    >
                      Anime movies
                    </Link>
                    <Link
                      href="/top-airing"
                      className="rounded px-2 py-1 hover:bg-panel-2"
                    >
                      Top airing
                    </Link>
                    <Link
                      href="/updates"
                      className="rounded px-2 py-1 hover:bg-panel-2"
                    >
                      New episodes
                    </Link>
                    <Link
                      href="/most-popular"
                      className="rounded px-2 py-1 hover:bg-panel-2"
                    >
                      Most popular
                    </Link>
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 text-xs font-bold uppercase text-mute">
                    Movies &amp; TV
                  </h3>
                  <div className="flex flex-col gap-1 text-sm">
                    <Link
                      href="/movies"
                      className="rounded px-2 py-1 hover:bg-panel-2"
                    >
                      Movies
                    </Link>
                    <Link
                      href="/series"
                      className="rounded px-2 py-1 hover:bg-panel-2"
                    >
                      TV series
                    </Link>
                    <Link
                      href="/trending"
                      className="rounded px-2 py-1 hover:bg-panel-2"
                    >
                      Trending
                    </Link>
                    <Link
                      href="/az-list"
                      className="rounded px-2 py-1 hover:bg-panel-2"
                    >
                      A–Z list
                    </Link>
                  </div>
                </div>
                <div>
                  <h3 className="mb-2 text-xs font-bold uppercase text-mute">
                    Genres
                  </h3>
                  <div className="flex max-h-48 flex-col gap-1 overflow-auto text-sm">
                    {GENRES.map((g) => (
                      <Link
                        key={g}
                        href={`/genre/${g.toLowerCase().replace(/\s+/g, "-")}`}
                        className="rounded px-2 py-1 hover:bg-panel-2"
                      >
                        {g}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </details>
          <Link
            href="/schedule"
            className="rounded-sm px-3 py-2 text-sm text-soft hover:bg-panel-2 hover:text-ink"
          >
            Schedule
          </Link>
          <Link
            href="/az-list"
            className="rounded-sm px-3 py-2 text-sm text-soft hover:bg-panel-2 hover:text-ink"
          >
            A–Z
          </Link>
          <Link
            href="/my-board"
            className="rounded-sm px-3 py-2 text-sm text-soft hover:bg-panel-2 hover:text-ink"
          >
            My List
          </Link>
        </nav>

        <form
          onSubmit={onSearch}
          role="search"
          className="ml-auto flex max-w-md flex-1 items-center gap-2 rounded-sm border border-line bg-panel px-3 py-1.5"
        >
          <span aria-hidden className="text-mute">
            🔍
          </span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search anime, movies, series…"
            aria-label="Search"
            className="w-full bg-transparent text-sm outline-none placeholder:text-mute"
          />
          <button
            type="submit"
            className="rounded-xs bg-panel-2 px-2 py-1 text-xs text-soft hover:text-ink"
          >
            Go
          </button>
        </form>

        <Link
          href="/random"
          title="Surprise me"
          className="hidden rounded-sm p-2 hover:bg-panel-2 sm:inline-block"
        >
          🎲
        </Link>
        <Link
          href="/my-board"
          title="My list"
          className="rounded-sm p-2 hover:bg-panel-2"
        >
          ♥
        </Link>
      </div>

      {open && (
        <nav
          ref={mobileRef}
          className="border-t border-line bg-panel p-3 md:hidden"
          aria-label="Mobile"
        >
          <div className="grid grid-cols-2 gap-1 text-sm">
            <Link
              href="/"
              className="rounded px-3 py-2 hover:bg-panel-2"
              onClick={() => setOpen(false)}
            >
              Home
            </Link>
            <Link
              href="/anime"
              className="rounded px-3 py-2 hover:bg-panel-2"
              onClick={() => setOpen(false)}
            >
              Anime
            </Link>
            <Link
              href="/movies"
              className="rounded px-3 py-2 hover:bg-panel-2"
              onClick={() => setOpen(false)}
            >
              Movies
            </Link>
            <Link
              href="/series"
              className="rounded px-3 py-2 hover:bg-panel-2"
              onClick={() => setOpen(false)}
            >
              Series
            </Link>
            <Link
              href="/schedule"
              className="rounded px-3 py-2 hover:bg-panel-2"
              onClick={() => setOpen(false)}
            >
              Schedule
            </Link>
            <Link
              href="/az-list"
              className="rounded px-3 py-2 hover:bg-panel-2"
              onClick={() => setOpen(false)}
            >
              A–Z
            </Link>
            <Link
              href="/my-board"
              className="rounded px-3 py-2 hover:bg-panel-2"
              onClick={() => setOpen(false)}
            >
              My List
            </Link>
            <Link
              href="/random"
              className="rounded px-3 py-2 hover:bg-panel-2"
              onClick={() => setOpen(false)}
            >
              Random
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
