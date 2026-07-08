import type { Metadata } from "next";

import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { sanityFetch } from "@/sanity/lib/fetch";
import { settingsQuery } from "@/sanity/lib/queries";
import type { Settings } from "@/sanity/lib/types";

export const metadata: Metadata = {
  metadataBase: new URL("https://mikespadier.com"),
  title: {
    default: "Mike Spadier — Fractional CMO",
    template: "%s — Mike Spadier",
  },
  description:
    "Mike Spadier is a Fractional CMO who turns fragmented marketing tactics into authentic brand strategies that drive long-term, measurable growth. Former CMO of Onnit and Still Austin Whiskey Co.",
  openGraph: {
    title: "Mike Spadier — Fractional CMO",
    description:
      "Turning fragmented marketing tactics into authentic brand strategies that drive measurable growth.",
    url: "https://mikespadier.com",
    siteName: "Mike Spadier",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await sanityFetch<Settings | null>({ query: settingsQuery });

  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Header settings={settings} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
      </body>
    </html>
  );
}
