import type { Metadata } from "next";

import { Eyebrow } from "@/components/ui";
import { PortableText } from "@/components/PortableText";
import { CtaBand } from "@/components/CtaBand";
import { sanityFetch } from "@/sanity/lib/fetch";
import { servicesQuery } from "@/sanity/lib/queries";
import type { ServicesPage } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "Fractional CMO Services",
  description:
    "Fractional CMO services from Mike Spadier — senior marketing leadership that turns fragmented tactics into an authentic brand strategy built for measurable growth.",
};

export default async function FractionalCmoPage() {
  const page = await sanityFetch<ServicesPage | null>({ query: servicesQuery });

  return (
    <>
      <section className="border-b border-line">
        <div className="container-page grid gap-10 pt-20 pb-16 md:grid-cols-[1fr_1fr] md:pt-28">
          <div>
            <Eyebrow>{page?.eyebrow || "Fractional CMO"}</Eyebrow>
            <h1 className="mt-5 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              {page?.heading ||
                "Senior marketing leadership — without the full-time hire."}
            </h1>
          </div>
          <div className="md:pt-10">
            {page?.intro ? (
              <PortableText value={page.intro} />
            ) : (
              <p className="prose-body">
                Most growing companies don't need another agency or a stack of
                disconnected tactics. They need someone who can set the strategy,
                build the team, and own the number. That's what I do.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Offerings */}
      {page?.offerings && page.offerings.length > 0 && (
        <section className="py-20">
          <div className="container-page">
            <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              {page.offeringsHeading || "What I bring to the table"}
            </h2>
            <div className="mt-12 grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {page.offerings.map((o, i) => (
                <div key={i}>
                  <div className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-sm font-semibold text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 className="mt-4 text-lg font-semibold tracking-tight">
                    {o.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">
                    {o.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Process */}
      {page?.process && page.process.length > 0 && (
        <section className="border-t border-line bg-paper-dim/50 py-20">
          <div className="container-page">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              {page.processHeading || "A clear path from noise to momentum"}
            </h2>
            <div className="mt-12 space-y-px overflow-hidden rounded-xl border border-line">
              {page.process.map((step, i) => (
                <div
                  key={i}
                  className="grid gap-4 bg-paper p-6 sm:grid-cols-[auto_1fr] sm:gap-8 sm:p-8"
                >
                  <p className="font-serif text-2xl text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </p>
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">
                      {step.title}
                    </h3>
                    <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      {page?.faq && page.faq.length > 0 && (
        <section className="py-20">
          <div className="container-page grid gap-10 md:grid-cols-[0.8fr_1.2fr]">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              {page.faqHeading || "Common questions"}
            </h2>
            <div className="divide-y divide-line border-t border-line">
              {page.faq.map((item, i) => (
                <details key={i} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold">
                    {item.question}
                    <span className="text-accent transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                    {item.answer}
                  </p>
                </details>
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
