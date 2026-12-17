"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { sectionFromPath, type Section } from "@/lib/section";

interface SiteModeValue {
  mode: Section;
  setMode: (mode: Section) => void;
}

const SiteModeContext = createContext<SiteModeValue | null>(null);

// Keeps the selected section alive across shared pages and client-side navigation.
export function SiteModeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<Section>("anime");
  const value = useMemo(() => ({ mode, setMode }), [mode]);
  return <SiteModeContext.Provider value={value}>{children}</SiteModeContext.Provider>;
}

/**
 * The current section: explicit section paths win, otherwise the last chosen tab.
 * Keeping it in sync here means every consumer (header, tabs, footer) agrees.
 */
export function useSection(): { section: Section; setSection: (section: Section) => void } {
  const pathname = usePathname();
  const ctx = useContext(SiteModeContext);
  if (!ctx) throw new Error("useSection must be used inside SiteModeProvider");

  const pathSection = sectionFromPath(pathname);
  const { mode, setMode } = ctx;
  useEffect(() => {
    if (pathSection) setMode(pathSection);
  }, [pathSection, setMode]);

  return { section: pathSection ?? mode, setSection: setMode };
}
