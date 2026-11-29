import { redirect } from "next/navigation";
import { mediaHref } from "@/lib/models/media";
import { getRandomAnime } from "@/lib/sources/anilist";

export const dynamic = "force-dynamic";

export default async function RandomPage() {
  const m = await getRandomAnime();
  if (!m) redirect("/anime");
  redirect(mediaHref(m));
}
