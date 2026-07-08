"use client";

import Link from "next/link";
import { useState } from "react";

import { Button, Spade } from "./ui";
import type { Settings } from "@/sanity/lib/types";

const FALLBACK_NAV = [
  { label: "Work", href: "/work" },
  { label: "Fractional CMO", href: "/fractional-cmo" },
  { label: "About", href: "/about" },
];

export function Header({ settings }: { settings: Settings | null }) {
  const [open, setOpen] = useState(false);
  const nav = settings?.nav?.length ? settings.nav : FALLBACK_NAV;
  const ctaLabel = settings?.ctaLabel || "Work with me";
  const ctaHref = settings?.ctaHref || "/fractional-cmo";

  return (
    <header className="sticky top-0 z-50 border-b border-line/70 bg-paper/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight"
          onClick={() => setOpen(false)}
        >
          Mike Spadier <Spade className="text-accent" />
        </Link>

        <nav className="hidden items-center gap-8 md:flex">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href || "/"}
              className="text-sm font-medium text-ink-soft transition-colors hover:text-accent"
            >
              {item.label}
            </Link>
          ))}
          <Button href={ctaHref} className="!px-5 !py-2">
            {ctaLabel}
          </Button>
        </nav>

        <button
          type="button"
          className="flex h-10 w-10 items-center justify-center md:hidden"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="text-xl">{open ? "✕" : "☰"}</span>
        </button>
      </div>

      {open && (
        <nav className="border-t border-line bg-paper md:hidden">
          <div className="container-page flex flex-col gap-1 py-4">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href || "/"}
                className="py-2 text-base font-medium text-ink-soft"
                onClick={() => setOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            <Button
              href={ctaHref}
              className="mt-3 w-full"
              variant="primary"
            >
              {ctaLabel}
            </Button>
          </div>
        </nav>
      )}
    </header>
  );
}
