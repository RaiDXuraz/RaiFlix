"use client";

import { useRouter } from "next/navigation";

export function SeasonSelect({ value, seasons, basePath }: { value: number; seasons: { number: number; name?: string }[]; basePath: string }) {
  const router = useRouter();
  return (
    <select aria-label="Season" className="rounded-sm border border-line bg-panel-2 px-2 py-1 text-sm" value={String(value)} onChange={(e) => router.push(`${basePath}?season=${e.target.value}&episode=1`)}>
      {seasons.map((s) => <option key={s.number} value={s.number}>{s.name || `Season ${s.number}`}</option>)}
    </select>
  );
}
