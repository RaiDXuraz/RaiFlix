import { notFound } from "next/navigation";
import { displayTitle, type MediaDetails } from "@/lib/models/media";
import { getAnimeById } from "@/lib/sources/anilist";
import { idFromSlug } from "@/lib/utils";
import { DetailsView } from "@/components/media/DetailsView";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const m = await getAnimeById(idFromSlug(params.slug));
  return m ? { title: displayTitle(m), description: m.description ?? undefined } : {};
}

export default async function AnimeDetailsPage({ params }: { params: { slug: string } }) {
  const m: MediaDetails | null = await getAnimeById(idFromSlug(params.slug));
  if (!m) notFound();
  return <DetailsView m={m} />;
}
