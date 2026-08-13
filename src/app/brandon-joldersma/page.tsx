import type { Metadata } from "next";

import { BrandonTracker } from "./BrandonTracker";

export const metadata: Metadata = {
  title: "Brandon Joldersma — Celestial Operations Center",
  description:
    "Round-the-clock atmospheric, heliospheric, and astrological monitoring of one specific man in Austin, Texas.",
  // Friendly-roast page about a real person — keep it out of search results.
  robots: { index: false, follow: false },
};

export default function BrandonJoldersmaPage() {
  return <BrandonTracker />;
}
