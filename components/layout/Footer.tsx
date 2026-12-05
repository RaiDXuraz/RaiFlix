import Link from "next/link";
import { SITE_NAME } from "@/lib/config";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-panel/40">
      <div className="wrap py-10 text-sm text-soft">
        <div className="grid gap-8 md:grid-cols-4">
          <div>
            <div className="mb-2 flex items-center gap-2 font-extrabold text-ink">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/raiflix-logo.png" alt="RaiFlix" className="h-8 w-auto" />
            </div>
            <p className="text-mute">Anime, movies &amp; series in one place. Streaming powered by third-party sources.</p>
          </div>
          <div>
            <h3 className="mb-2 font-bold text-ink">Watch</h3>
            <ul className="space-y-1">
              <li><Link href="/anime" className="hover:text-ink">Anime</Link></li>
              <li><Link href="/movies" className="hover:text-ink">Movies</Link></li>
              <li><Link href="/series" className="hover:text-ink">TV series</Link></li>
              <li><Link href="/trending" className="hover:text-ink">Trending</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="mb-2 font-bold text-ink">Browse</h3>
            <ul className="space-y-1">
              <li><Link href="/schedule" className="hover:text-ink">Schedule</Link></li>
              <li><Link href="/az-list" className="hover:text-ink">A–Z list</Link></li>
              <li><Link href="/top-airing" className="hover:text-ink">Top airing</Link></li>
              <li><Link href="/most-popular" className="hover:text-ink">Most popular</Link></li>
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
