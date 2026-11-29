# RaiFlix

Anime, movies & TV series streaming site. **Next.js 14 (App Router) + TypeScript + TailwindCSS**, hls.js player.

- **Streaming:** [Aniflow API](https://api.aniflow.cc) (embed iframe + JSON play + proxied HLS `.m3u8`, subtitles, audio tracks, intro/outro skip, multi-server). Self-hostable; override with `ANIFLOW_BASE_URL`.
- **Anime catalog:** [AniList GraphQL](https://anilist.co/graphiql) (no key).
- **Movies/TV catalog:** [TMDB v3](https://www.themoviedb.org/settings/api) (free key).
- **UI/UX** reference: hianime-style dark theme (see `app/globals.css` + `tailwind.config.ts`).

## Setup

```bash
npm install
cp .env.example .env.local
# add TMDB_API_KEY (or TMDB_READ_ACCESS_TOKEN) for movies + TV; anime works without it
npm run dev        # http://localhost:3000
```

Build & run production:

```bash
npm run build
npm start
```

## Layout

```
app/                 # App Router pages + /api routes
  api/stream         # normalized proxy -> Aniflow (anime|movie|tv)
  api/catalog/search # merged AniList + TMDB search
components/
  layout/            # Header, Footer
  media/             # MediaCard, SectionRow, HeroSpotlight, AddToList, ListPage
  player/            # Player (hls.js + iframe embed, subtitles, server/audio/speed, skip, resume, auto-next)
  series/            # SeasonSelect
lib/
  sources/anilist.ts # AniList GraphQL
  sources/tmdb.ts    # TMDB v3
  sources/aniflow.ts # embed/meu8/download URL builders + JSON play + postMessage protocol
  models/media.ts    # unified Media model + slugs
  config.ts
```

## Streaming endpoints used (Aniflow base `https://api.aniflow.cc`)

- Anime: `/embed/anime/{ani|mal}/{id}/{episode}/audio="english"|"japanese"`, `/api/anime/play?anilistId=&episode=&audio=en|jp`, `/meu8/anime/...`, `/api/download/anime/...`, `/api/anime/skip-times`, `/api/anime/flow-skip-times`
- Movie: `/embed/movie/{tmdb_id}/...`, `/api/movie/play?tmdb_id=&audio=`, `/meu8/movie/...`, `/api/download/movie/...`
- TV: `/embed/tv/{tmdb_id}/{season}/{episode}/...`, `/api/tv/play?tmdb_id=&season=&episode=&audio=`, `/meu8/tv/...`, `/api/download/tv/...`
- `?server=`, `?startAt=`, `?autoskipIntro=`, `?autoskipOutro=`, `?quality=1080|720|480`
- Proxied HLS + subtitles; **iframe `postMessage`** API (`source:"aniembed"`, `PLAYER_EVENT`, `watching-log`, commands `play/pause/seek/setVolume/setMuted/setPlaybackRate/setProvider/getState/getStatus`)

## Notes

- Aniflow does **not** host video; streams are resolved from public third-party sources. Copyright stays with rights holders. See `/dmca`. Check your local laws & hosting ToS before launching publicly.
- **Self-host Aniflow** (`github.com/realmichaelstetson/AniFlow-API`, Node 18.17+, MIT) for reliability; on datacenter IPs set `OUTBOUND_PROXY_URL`, `SCRAPER_API_KEY`, or `FLARESOLVERR_URL` on the Aniflow instance. Hosted `api.aniflow.cc` is a fallback.
- Anime streaming needs an **AniList id** (or MAL id); movie/TV streaming needs a **TMDB id**.
- AniList ~90 req/min; TMDB ~40 req/10s. Server-side `fetch` caching + Next ISR (`revalidate`) is applied; add your own cache if scaling.

## Persistence

No accounts. "My list", favorites, continue-watching, and settings are stored in `localStorage` (`ms.*`). Watch progress saves every ~5s and resumes automatically.
