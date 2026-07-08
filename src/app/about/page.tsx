import type { Metadata } from "next";
import Image from "next/image";

import { Eyebrow, Spade } from "@/components/ui";
import { PortableText } from "@/components/PortableText";
import { CtaBand } from "@/components/CtaBand";
import { sanityFetch } from "@/sanity/lib/fetch";
import { aboutQuery } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { AboutPage } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "About",
  description:
    "Mike Spadier has been a professional marketer since 2003 — former CMO of Onnit and Still Austin Whiskey Co., and founder of the agency Heart of the Sun.",
};

export default async function AboutPageRoute() {
  const page = await sanityFetch<AboutPage | null>({ query: aboutQuery });

  return (
    <>
      <section className="border-b border-line">
        <div className="container-page grid gap-12 pt-20 pb-16 md:grid-cols-[1.2fr_0.8fr] md:items-center md:pt-28">
          <div>
            <Eyebrow>About</Eyebrow>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              {page?.heading ||
                "A marketer who's spent 20+ years making brands impossible to ignore."}
            </h1>
          </div>
          <div className="relative mx-auto aspect-[4/5] w-full max-w-xs overflow-hidden rounded-2xl bg-paper-dim">
            {page?.portrait?.asset ? (
              <Image
                src={urlFor(page.portrait)
                  .width(640)
                  .height(800)
                  .fit("crop")
                  .auto("format")
                  .url()}
                alt="Mike Spadier"
                fill
                priority
                sizes="(max-width: 768px) 80vw, 30vw"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-[7rem] text-line">
                <Spade />
              </div>
            )}
          </div>
        </div>
      </section>

      {page?.bio && (
        <section className="py-16">
          <div className="container-page mx-auto max-w-2xl">
            <PortableText value={page.bio} />
          </div>
        </section>
      )}

      {page?.timeline && page.timeline.length > 0 && (
        <section className="border-t border-line py-20">
          <div className="container-page">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {page.timelineHeading || "The path so far"}
            </h2>
            <div className="mt-12 border-t border-line">
              {page.timeline.map((item, i) => (
                <div
                  key={i}
                  className="grid gap-3 border-b border-line py-8 md:grid-cols-[160px_1fr] md:gap-10"
                >
                  <p className="font-serif text-xl text-accent">{item.year}</p>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        heading={page?.ctaHeading}
        body={page?.ctaBody}
        button={page?.ctaButton}
      />
    </>
  );
}
