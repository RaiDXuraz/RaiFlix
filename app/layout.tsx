import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { SectionTabs } from "@/components/layout/SectionTabs";
import { SiteModeProvider } from "@/components/layout/SiteMode";
import { SITE_NAME, SITE_URL } from "@/lib/config";

export const metadata: Metadata = {
  title: { default: `${SITE_NAME} — Anime, Movies & Series`, template: `%s · ${SITE_NAME}` },
  description: `Watch anime, movies and TV series online. Trending, top airing, new episodes and schedule on ${SITE_NAME}.`,
  metadataBase: new URL(SITE_URL),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-bg text-ink antialiased">
        <SiteModeProvider>
          <Header />
          <SectionTabs />
          <main id="main-content">{children}</main>
          <Footer />
        </SiteModeProvider>
      </body>
    </html>
  );
}
