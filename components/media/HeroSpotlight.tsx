import Link from "next/link";
import { displayTitle, kindLabel, watchHref, type Media } from "@/lib/models/media";

// Anikoto ".hotest" style spotlight carousel
export function HeroSpotlight({ items }: { items: Media[] }) {
  const slides = items.slice(0, 9);
  if (!slides.length) return null;
  return (
    <section className="wrap mt-4" aria-label="Spotlight">
      <div className="relative overflow-hidden rounded-lg bg-panel ring-1 ring-line">
        <div className="flex snap-x snap-mandatory overflow-x-auto">
          {slides.map((m, i) => (
            <article key={`${m.source}-${m.id}`} className="relative min-w-full snap-start" aria-label={`${i + 1} of ${slides.length}`}>
              <div className="absolute inset-0" aria-hidden>
                {(m.banner || m.poster) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={m.banner || m.poster || ""} alt="" className="h-full w-full object-cover object-center" />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-bg via-bg/45 to-transparent" />
                <div className="absolute inset-0 bg-gradient-to-t from-bg/80 via-transparent to-transparent" />
              </div>
              <div className="relative z-10 flex min-h-[420px] max-w-2xl flex-col justify-end p-6 sm:p-10">
                <p className="ak-sub mb-2 font-semibold text-accent" style={{ fontSize: "1.2rem" }}>#{i + 1} Spotlight</p>
                <h1 className="ak-title font-display text-[2.1rem] font-bold leading-tight text-white sm:text-[3rem] lg:text-[3.6rem]" style={{ display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{displayTitle(m)}</h1>
                <div className="ak-detail mt-3 flex flex-wrap items-center text-soft" style={{ gap: "6px 14px", fontSize: "1.1rem" }}>
                  <span className="it inline-flex items-center gap-1.5"><i className="fas fa-play-circle opacity-60" aria-hidden />{kindLabel(m.kind, m.format)}</span>
                  {(m.year || m.season) && <span className="it inline-flex items-center gap-1.5"><i className="fas fa-calendar opacity-60" aria-hidden />{m.year ?? m.season}</span>}
                  {m.score != null && <span className="it inline-flex items-center gap-1.5"><i className="fas fa-star" style={{ color: "#e0a458" }} aria-hidden />{m.score.toFixed(2)}</span>}
                  {m.episodes != null && <span className="it inline-flex items-center gap-1.5"><i className="fas fa-film opacity-60" aria-hidden />{m.episodes} eps</span>}
                </div>
                {m.description && <p className="ak-desc mt-3 line-clamp-3 max-w-xl" style={{ color: "#a0b1c5", fontSize: "1.15rem", fontWeight: 300, lineHeight: 1.6 }}>{m.description}</p>}
                <div className="ak-btns mt-5 flex flex-wrap gap-3" style={{ gap: 10 }}>
                  <Link href={watchHref(m)} className="btn" style={{ fontSize: "1.25rem", fontWeight: 700, padding: ".55rem 1.8rem", borderRadius: ".5rem" }}><i className="fas fa-play" aria-hidden /> Watch now</Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
