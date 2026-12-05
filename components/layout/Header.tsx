"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { SITE_NAME } from "@/lib/config";
import { displayTitle, kindLabel, mediaHref, type Media } from "@/lib/models/media";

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
  const [suggestions, setSuggestions] = useState<Media[]>([]);
  const [focused, setFocused] = useState(false);
  const [active, setActive] = useState(-1);
  const [searching, setSearching] = useState(false);
  const [searchFailed, setSearchFailed] = useState(false);
  const showSuggestions = focused && q.trim().length >= 2;

  useEffect(() => {
    setSuggestions([]);
    setActive(-1);
    setSearchFailed(false);
    if (!focused || q.trim().length < 2) {
      setSearching(false);
      return;
    }
    const controller = new AbortController();
    setSearching(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/catalog/search?q=${encodeURIComponent(q.trim())}`, { signal: controller.signal });
        if (!res.ok) throw new Error("Search failed");
        const data = await res.json() as { results: Media[] };
        if (!controller.signal.aborted) setSuggestions(data.results.slice(0, 8));
      } catch {
        if (!controller.signal.aborted) setSearchFailed(true);
      } finally {
        if (!controller.signal.aborted) setSearching(false);
      }
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [q, focused]);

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
    setFocused(false);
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
          <details ref={browseRef} className="group relative" open={browseOpen}
            onMouseEnter={() => setBrowseOpen(true)}
            onMouseLeave={(e) => {
              if (!e.currentTarget.contains(document.activeElement)) setBrowseOpen(false);
            }}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(":hover")) setBrowseOpen(false);
            }}
          >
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
              className="absolute left-0 top-full z-50 w-[560px] rounded bg-panel p-4 shadow-xl ring-1 ring-line"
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
          className="relative ml-auto flex max-w-md flex-1 items-center gap-2 rounded-sm border border-line bg-panel px-3 py-1.5"
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
        >
          <span aria-hidden className="text-mute">
            🔍
          </span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search anime, movies, series…"
            aria-label="Search"
            autoComplete="off"
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={showSuggestions}
            aria-controls="search-suggestions"
            aria-activedescendant={active >= 0 ? `search-suggestion-${active}` : undefined}
            onFocus={() => setFocused(true)}
            onKeyDown={(e) => {
              if (e.key === "Escape") { setFocused(false); setActive(-1); }
              if (showSuggestions && suggestions.length && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
                e.preventDefault();
                setActive((i) => e.key === "ArrowDown" ? (i + 1) % suggestions.length : (i <= 0 ? suggestions.length - 1 : i - 1));
              }
              if (e.key === "Enter" && showSuggestions && active >= 0 && suggestions[active]) {
                e.preventDefault();
                setFocused(false);
                router.push(mediaHref(suggestions[active]));
              }
            }}
            className="w-full bg-transparent text-sm outline-none placeholder:text-mute"
          />
          <button
            type="submit"
            className="rounded-xs bg-panel-2 px-2 py-1 text-xs text-soft hover:text-ink"
          >
            Go
          </button>
          {showSuggestions && (
            <div className="absolute inset-x-0 top-full z-50 mt-2 max-h-96 overflow-auto rounded border border-line bg-panel shadow-xl">
              <ul id="search-suggestions" role="listbox" aria-label="Search suggestions">
                {suggestions.map((m, i) => (
                  <li key={`${m.source}-${m.kind}-${m.id}`} id={`search-suggestion-${i}`} role="option" aria-selected={i === active}>
                    <Link href={mediaHref(m)} onClick={() => setFocused(false)} className={`block px-3 py-2 hover:bg-panel-2 ${i === active ? "bg-panel-2" : ""}`}>
                      <span className="block text-sm font-semibold">{displayTitle(m)}</span>
                      <span className="text-xs text-mute">{kindLabel(m.kind, m.format)}{m.year ? ` · ${m.year}` : ""}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {!suggestions.length && <p role="status" className="px-3 py-3 text-sm text-mute">{searching ? "Searching..." : searchFailed ? "Suggestions unavailable. Press Enter to search." : "No matches found."}</p>}
              <Link href={`/search?q=${encodeURIComponent(q.trim())}`} onClick={() => setFocused(false)} className="block border-t border-line px-3 py-2 text-sm text-accent">View all results</Link>
            </div>
          )}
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
