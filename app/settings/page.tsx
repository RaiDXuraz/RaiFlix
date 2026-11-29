"use client";

import { useEffect, useState } from "react";
import { readLocal, writeLocal } from "@/lib/utils";

interface Settings {
  titleLang: "en" | "jp";
  audio: "english" | "japanese";
  autoSkip: boolean;
  autoNext: boolean;
  theme: "dark" | "light";
}

const KEY = "ms.settings";
const DEFAULTS: Settings = { titleLang: "en", audio: "english", autoSkip: true, autoNext: true, theme: "dark" };

export default function SettingsPage() {
  const [s, setS] = useState<Settings>(DEFAULTS);
  useEffect(() => { setS({ ...DEFAULTS, ...readLocal<Partial<Settings>>(KEY, {}) }); }, []);

  function update<K extends keyof Settings>(k: K, v: Settings[K]) {
    const next = { ...s, [k]: v };
    setS(next); writeLocal(KEY, next);
  }

  return (
    <div className="wrap max-w-2xl py-8">
      <h1 className="section-title mb-6 text-2xl">Settings</h1>
      <div className="space-y-4 rounded border border-line bg-panel p-5 text-sm">
        <Row label="Title language">
          <Seg value={s.titleLang} options={[["en", "EN"], ["jp", "JP"]]} onChange={(v) => update("titleLang", v as Settings["titleLang"])} />
        </Row>
        <Row label="Default audio">
          <Seg value={s.audio} options={[["english", "Dub"], ["japanese", "Sub"]]} onChange={(v) => update("audio", v as Settings["audio"])} />
        </Row>
        <Row label="Auto skip intro/outro">
          <Seg value={s.autoSkip ? "1" : "0"} options={[["1", "On"], ["0", "Off"]]} onChange={(v) => update("autoSkip", v === "1")} />
        </Row>
        <Row label="Auto next episode">
          <Seg value={s.autoNext ? "1" : "0"} options={[["1", "On"], ["0", "Off"]]} onChange={(v) => update("autoNext", v === "1")} />
        </Row>
      </div>
      <p className="mt-4 text-xs text-mute">Settings are stored locally in your browser. Player-level toggles on the watch page override these.</p>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return <div className="flex items-center justify-between gap-4"><span>{label}</span>{children}</div>;
}

function Seg({ value, options, onChange }: { value: string; options: [string, string][]; onChange: (v: string) => void }) {
  return (
    <div className="flex overflow-hidden rounded-sm border border-line">
      {options.map(([v, label]) => (
        <button key={v} className={`px-3 py-1.5 ${value === v ? "bg-accent font-bold text-[#fff]" : "bg-panel-2 text-soft"}`} onClick={() => onChange(v)}>{label}</button>
      ))}
    </div>
  );
}
