import Link from "next/link";
import { redirect } from "next/navigation";
import { searchAnime } from "@/lib/sources/anilist";
import { watchHref } from "@/lib/models/media";

const normalize = (title: string) => title.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");

export default async function RankedAnimeWatch({ searchParams }: { searchParams: { title?: string; alternate?: string } }) {
  const title = searchParams.title?.trim();
  if (!title) redirect("/");
  const names = [title, searchParams.alternate?.trim()].filter((s): s is string => Boolean(s));
  const targets = names.map(normalize);
  for (const name of names) {
    const results = await searchAnime(name, 25);
    const match = results.find((m) =>
      Object.values(m.title).some((value) => value && targets.includes(normalize(value))),
    );
    if (match) redirect(watchHref(match, 1));
  }
  return (
    <div className="wrap py-8">
      <h1 className="section-title">{title}</h1>
      <p className="my-4 text-mute">This season could not be matched in the catalog right now.</p>
      <Link className="btn-soft" href={`/top-anime/watch?${new URLSearchParams({ title, ...(searchParams.alternate ? { alternate: searchParams.alternate } : {}) })}`}>Try again</Link>
    </div>
  );
}
