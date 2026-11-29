import { ListPage } from "@/components/media/ListPage";
import { getAnimeByGenre } from "@/lib/sources/anilist";

export const revalidate = 300;

function titleCase(s: string) { return s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); }

export default async function GenrePage({ params }: { params: { slug: string } }) {
  const genre = titleCase(params.slug);
  let items = await getAnimeByGenre(genre, 48);
  if (!items.length) items = await getAnimeByGenre(params.slug, 48);
  return <ListPage title={genre} subtitle={`${genre} anime, best first`} items={items} emptyMessage={`No anime found for genre "${genre}".`} />;
}
