import Image from "next/image";

import { Button, Eyebrow, Spade } from "@/components/ui";
import { ProjectCard } from "@/components/ProjectCard";
import { PortableText } from "@/components/PortableText";
import { CtaBand } from "@/components/CtaBand";
import { sanityFetch } from "@/sanity/lib/fetch";
import { homeQuery } from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { HomePage } from "@/sanity/lib/types";

export default async function Home() {
  const home = await sanityFetch<HomePage | null>({ query: homeQuery });

  const heading =
    home?.heading ||
    "I turn scattered marketing tactics into brands people love.";
  const eyebrow = home?.eyebrow || "Fractional CMO";
  const subheading =
    home?.subheading ||
    "For 20+ years I've helped founders and teams build fanatical brand followings — from a small supplement startup called Onnit to Still Austin Whiskey Co.";

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container-page grid gap-12 pt-20 pb-24 md:grid-cols-[1.15fr_0.85fr] md:items-center md:pt-28 md:pb-32">
          <div>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              {heading}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              {subheading}
            </p>
            <div className="mt-9 flex flex-wrap gap-4">
              <Button href={home?.primaryCta?.href || "/fractional-cmo"}>
                {home?.primaryCta?.label || "Work with me"}
              </Button>
              <Button href={home?.secondaryCta?.href || "/work"} variant="outline">
                {home?.secondaryCta?.label || "See the work"}
              </Button>
            </div>
          </div>

          <div className="relative">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-sm overflow-hidden rounded-2xl bg-paper-dim">
              {home?.portrait?.asset ? (
                <Image
                  src={urlFor(home.portrait)
                    .width(720)
                    .height(900)
                    .fit("crop")
                    .auto("format")
                    .url()}
                  alt="Mike Spadier"
                  fill
                  priority
                  sizes="(max-width: 768px) 90vw, 40vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-[8rem] text-line">
                  <Spade />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      {home?.stats && home.stats.length > 0 && (
        <section className="border-y border-line bg-paper-dim/60">
          <div className="container-page grid grid-cols-2 gap-8 py-12 sm:grid-cols-4">
            {home.stats.map((stat, i) => (
              <div key={i}>
                <p className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                  {stat.value}
                </p>
                <p className="mt-1 text-sm text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Intro */}
      {(home?.introHeading || home?.introBody) && (
        <section className="py-24">
          <div className="container-page grid gap-10 md:grid-cols-[0.9fr_1.1fr]">
            {home?.introHeading && (
              <h2 className="text-2xl font-semibold leading-snug tracking-tight sm:text-3xl">
                {home.introHeading}
              </h2>
            )}
            {home?.introBody && <PortableText value={home.introBody} />}
          </div>
        </section>
      )}

      {/* Featured work */}
      {home?.featuredProjects && home.featuredProjects.length > 0 && (
        <section className="border-t border-line py-24">
          <div className="container-page">
            <div className="mb-10 flex items-end justify-between gap-4">
              <div>
                <Eyebrow>Selected work</Eyebrow>
                <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
                  {home.featuredHeading || "Brands I've helped build"}
                </h2>
              </div>
              <Button href="/work" variant="ghost" className="hidden sm:inline-flex">
                All work →
              </Button>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {home.featuredProjects.map((project) => (
                <ProjectCard key={project._id} project={project} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Clients */}
      {home?.clients && home.clients.length > 0 && (
        <section className="border-t border-line py-16">
          <div className="container-page text-center">
            <p className="eyebrow">
              {home.clientsHeading || "Trusted by teams at"}
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-lg font-medium text-muted">
              {home.clients.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </div>
          </div>
        </section>
      )}

      <CtaBand
        heading={home?.ctaHeading}
        body={home?.ctaBody}
        button={home?.ctaButton}
      />
    </>
  );
}
