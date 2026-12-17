"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { displayTitle, kindLabel, mediaHref, type Media } from "@/lib/models/media";
import { useSection } from "@/components/layout/SiteMode";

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

const navLink = "rounded-sm px-3 py-2 text-sm text-soft hover:bg-panel-2 hover:text-ink";
const menuLink = "rounded px-2 py-1 hover:bg-panel-2";

function AnimeBrowseMenu() {
  return (
    <div className="grid grid-cols-3 gap-4">
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase text-mute">Anime</h3>
        <div className="flex flex-col gap-1 text-sm">
          <Link href="/anime" className={menuLink}>Anime series</Link>
          <Link href="/anime-movies" className={menuLink}>Anime movies</Link>
          <Link href="/top-airing" className={menuLink}>Top airing</Link>
          <Link href="/updates" className={menuLink}>New episodes</Link>
          <Link href="/most-popular" className={menuLink}>Most popular</Link>
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase text-mute">Rankings</h3>
        <div className="flex flex-col gap-1 text-sm">
          <Link href="/trending" className={menuLink}>Trending</Link>
          <Link href="/most-favorite" className={menuLink}>Most favorited</Link>
          <Link href="/completed" className={menuLink}>Completed</Link>
          <Link href="/top-upcoming" className={menuLink}>Top upcoming</Link>
          <Link href="/az-list" className={menuLink}>A–Z list</Link>
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase text-mute">Genres</h3>
        <div className="flex max-h-48 flex-col gap-1 overflow-auto text-sm">
          {GENRES.map((g) => (
            <Link key={g} href={`/genre/${g.toLowerCase().replace(/\s+/g, "-")}`} className={menuLink}>
              {g}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

function MoviesBrowseMenu() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase text-mute">Movies</h3>
        <div className="flex flex-col gap-1 text-sm">
          <Link href="/movies/popular" className={menuLink}>Popular movies</Link>
          <Link href="/movies/trending" className={menuLink}>Trending movies</Link>
          <Link href="/movies/top-rated" className={menuLink}>Top rated movies</Link>
          <Link href="/movies/now-playing" className={menuLink}>In theatres</Link>
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-xs font-bold uppercase text-mute">TV shows</h3>
        <div className="flex flex-col gap-1 text-sm">
          <Link href="/series" className={menuLink}>Popular series</Link>
          <Link href="/series/trending" className={menuLink}>Trending series</Link>
          <Link href="/series/top-rated" className={menuLink}>Top rated series</Link>
        </div>
      </div>
    </div>
  );
}

export function Header() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [browseOpen, setBrowseOpen] = useState(false);
  const browseRef = useRef<HTMLDetailsElement>(null);
  const mobileRef = useRef<HTMLElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { section, setSection } = useSection();
  const isMovies = section === "movies";
  const homeHref = isMovies ? "/movies" : "/";
  const searchBase = isMovies ? "/movies/search" : "/search";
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
        const res = await fetch(`/api/catalog/search?section=${section}&q=${encodeURIComponent(q.trim())}`, { signal: controller.signal });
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
  }, [q, focused, section]);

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
        setSearchOpen(false);
        setFocused(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [browseOpen, open]);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(() => searchInputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [searchOpen]);

  function onSearch(e: React.FormEvent) {
    e.preventDefault();
    setFocused(false);
    setSearchOpen(false);
    if (q.trim()) router.push(`${searchBase}?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg/90 backdrop-blur">
      <div className={`wrap flex items-center gap-2 py-3 md:h-16 md:flex-nowrap md:gap-3 md:py-0 ${searchOpen ? "flex-wrap" : "flex-nowrap"}`}>
        <button
          aria-label="Open menu"
          className="shrink-0 rounded-sm p-2 hover:bg-panel-2 md:hidden"
          onClick={() => setOpen((v) => !v)}
        >
          ☰
        </button>
        <Link href={homeHref} className="flex shrink-0 items-center" aria-label="RaiFlix home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/raiflix-logo.png" alt="RaiFlix" className="h-7 w-auto sm:h-9" />
        </Link>

        <nav
          className="ml-2 hidden items-center gap-1 md:flex"
          aria-label="Main"
        >
          <Link href={homeHref} className={navLink}>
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
              className={`absolute left-0 top-full z-50 ${isMovies ? "w-[460px]" : "w-[560px]"} rounded bg-panel p-4 shadow-xl ring-1 ring-line`}
              onClick={(event) => {
                if ((event.target as Element).closest("a")) setBrowseOpen(false);
              }}
            >
              {isMovies ? <MoviesBrowseMenu /> : <AnimeBrowseMenu />}
            </div>
          </details>
          {isMovies ? (
            <>
              <Link href="/movies/popular" className={navLink}>
                Movies
              </Link>
              <Link href="/series" className={navLink}>
                TV series
              </Link>
            </>
          ) : (
            <>
              <Link href="/schedule" className={navLink}>
                Schedule
              </Link>
              <Link href="/az-list" className={navLink}>
                A–Z
              </Link>
            </>
          )}
          <Link href="/my-board" className={navLink}>
            My List
          </Link>
        </nav>

        <form
          id="header-search"
          onSubmit={onSearch}
          role="search"
          className={`${searchOpen ? "flex" : "hidden"} relative order-last w-full min-w-0 items-center gap-2 rounded-sm border border-line bg-panel px-3 py-1.5 md:order-none md:ml-auto md:flex md:w-auto md:max-w-md md:flex-1`}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4 shrink-0 text-mute" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            ref={searchInputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={isMovies ? "Search movies & TV…" : "Search anime…"}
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
            className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-mute"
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
                    <Link href={mediaHref(m)} onClick={() => { setFocused(false); setSearchOpen(false); }} className={`block px-3 py-2 hover:bg-panel-2 ${i === active ? "bg-panel-2" : ""}`}>
                      <span className="block text-sm font-semibold">{displayTitle(m)}</span>
                      <span className="text-xs text-mute">{kindLabel(m.kind, m.format)}{m.year ? ` · ${m.year}` : ""}</span>
                    </Link>
                  </li>
                ))}
              </ul>
              {!suggestions.length && <p role="status" className="px-3 py-3 text-sm text-mute">{searching ? "Searching..." : searchFailed ? "Suggestions unavailable. Press Enter to search." : "No matches found."}</p>}
              <Link href={`${searchBase}?q=${encodeURIComponent(q.trim())}`} onClick={() => { setFocused(false); setSearchOpen(false); }} className="block border-t border-line px-3 py-2 text-sm text-accent">View all results</Link>
            </div>
          )}
        </form>

        {!isMovies && (
          <Link
            href="/random"
            title="Surprise me"
            className="hidden shrink-0 rounded-sm p-2 hover:bg-panel-2 sm:inline-block"
          >
            🎲
          </Link>
        )}
        <button
          type="button"
          aria-label={searchOpen ? "Close search" : "Open search"}
          aria-expanded={searchOpen}
          aria-controls="header-search"
          className="mx-auto flex shrink-0 items-center gap-1.5 rounded-sm border border-line bg-panel px-2.5 py-1.5 text-sm text-soft hover:border-accent/60 hover:text-ink md:hidden"
          onClick={() => setSearchOpen((v) => !v)}
        >
          {searchOpen ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3.5-3.5" strokeLinecap="round" />
            </svg>
          )}
          {searchOpen ? "Close" : "Search"}
        </button>
        <Link
          href="/my-board"
          title="My list"
          className="shrink-0 rounded-sm p-2 hover:bg-panel-2"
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
            <Link href={homeHref} className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>
              Home
            </Link>
            {isMovies ? (
              <>
                <Link href="/movies/popular" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Popular movies</Link>
                <Link href="/movies/trending" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Trending movies</Link>
                <Link href="/movies/top-rated" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Top rated movies</Link>
                <Link href="/movies/now-playing" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>In theatres</Link>
                <Link href="/series" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Popular series</Link>
                <Link href="/series/trending" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Trending series</Link>
                <Link href="/series/top-rated" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Top rated series</Link>
              </>
            ) : (
              <>
                <Link href="/anime" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Anime series</Link>
                <Link href="/anime-movies" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Anime movies</Link>
                <Link href="/top-airing" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Top airing</Link>
                <Link href="/updates" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>New episodes</Link>
                <Link href="/schedule" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>Schedule</Link>
                <Link href="/az-list" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>A–Z</Link>
              </>
            )}
            <Link href="/my-board" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>
              My List
            </Link>
            {!isMovies && (
              <Link href="/random" className="rounded px-3 py-2 hover:bg-panel-2" onClick={() => setOpen(false)}>
                Random
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
