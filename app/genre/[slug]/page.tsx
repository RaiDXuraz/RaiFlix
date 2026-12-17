import { ListPage } from "@/components/media/ListPage";
import { getAnimeByGenre } from "@/lib/sources/anilist";

export const revalidate = 300;

function titleCase(s: string) { return s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); }

export default async function GenrePage({ params, searchParams }: { params: { slug: string }; searchParams: { page?: string } }) {
  const page = Math.max(1, Number(searchParams.page || 1) || 1);
  const genre = titleCase(params.slug);
  let items = await getAnimeByGenre(genre, 48, page);
  if (!items.length && page === 1) items = await getAnimeByGenre(params.slug, 48, page);
  return <ListPage title={genre} subtitle={`${genre} anime, best first`} items={items} page={page} prevHref={page > 1 ? `/genre/${params.slug}?page=${page - 1}` : null} nextHref={items.length >= 48 ? `/genre/${params.slug}?page=${page + 1}` : null} emptyMessage={`No anime found for genre "${genre}".`} />;
}
