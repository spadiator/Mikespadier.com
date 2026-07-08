import Link from "next/link";

import { Spade } from "./ui";
import type { Settings } from "@/sanity/lib/types";

const FALLBACK_NAV = [
  { label: "Work", href: "/work" },
  { label: "Fractional CMO", href: "/fractional-cmo" },
  { label: "About", href: "/about" },
];

export function Footer({ settings }: { settings: Settings | null }) {
  const nav = settings?.nav?.length ? settings.nav : FALLBACK_NAV;
  const email = settings?.email || "hello@mikespadier.com";
  const socials = settings?.socials?.length
    ? settings.socials
    : [
        { platform: "LinkedIn", url: "https://www.linkedin.com/in/mikespadier/" },
        { platform: "Instagram", url: "https://www.instagram.com/mikespadier/" },
        { platform: "YouTube", url: "https://www.youtube.com/@mikespadier" },
      ];
  const year = 2026;

  return (
    <footer className="border-t border-line bg-paper-dim">
      <div className="container-page py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <p className="flex items-center gap-2 text-lg font-semibold">
              Mike Spadier <Spade className="text-accent" />
            </p>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              {settings?.tagline ||
                "Fractional CMO helping founders build brands people love."}
            </p>
            <a
              href={`mailto:${email}`}
              className="mt-4 inline-block text-sm font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-accent"
            >
              {email}
            </a>
          </div>

          <div className="flex gap-16">
            <div>
              <p className="eyebrow mb-4">Explore</p>
              <ul className="space-y-2">
                {nav.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href || "/"}
                      className="text-sm text-ink-soft hover:text-accent"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="eyebrow mb-4">Elsewhere</p>
              <ul className="space-y-2">
                {socials.map((s) => (
                  <li key={s.platform}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm text-ink-soft hover:text-accent"
                    >
                      {s.platform}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} Mike Spadier.{" "}
            {settings?.footerNote || "All rights reserved."}
          </p>
          <p>Austin, Texas</p>
        </div>
      </div>
    </footer>
  );
}
