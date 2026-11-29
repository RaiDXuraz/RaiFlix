"use client";

import { useEffect, useState } from "react";
import { readLocal, writeLocal } from "@/lib/utils";
import type { Media } from "@/lib/models/media";

const LIST_KEY = "ms.mylist";
const FAV_KEY = "ms.favorites";

interface StoredItem { key: string; media: Media; addedAt: number; }

export function AddToList({ media }: { media: Media }) {
  const key = `${media.source}-${media.kind}-${media.id}`;
  const [inList, setInList] = useState(false);
  const [inFav, setInFav] = useState(false);

  useEffect(() => {
    setInList(readLocal<StoredItem[]>(LIST_KEY, []).some((x) => x.key === key));
    setInFav(readLocal<StoredItem[]>(FAV_KEY, []).some((x) => x.key === key));
  }, [key]);

  function toggle(storeKey: string, active: boolean, set: (v: boolean) => void) {
    const list = readLocal<StoredItem[]>(storeKey, []).filter((x) => x.key !== key);
    if (!active) list.unshift({ key, media, addedAt: Date.now() });
    writeLocal(storeKey, list);
    set(!active);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button className={`btn-soft ${inList ? "border-accent text-accent" : ""}`} onClick={() => toggle(LIST_KEY, inList, setInList)}>{inList ? "✓ In my list" : "+ My list"}</button>
      <button className={`btn-soft ${inFav ? "border-accent text-accent" : ""}`} onClick={() => toggle(FAV_KEY, inFav, setInFav)}>{inFav ? "♥ Favorited" : "♡ Favorite"}</button>
    </div>
  );
}
