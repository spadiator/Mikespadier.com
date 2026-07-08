import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { PortableText } from "@/components/PortableText";
import { CtaBand } from "@/components/CtaBand";
import { Button } from "@/components/ui";
import { sanityFetch } from "@/sanity/lib/fetch";
import {
  projectBySlugQuery,
  projectSlugsQuery,
} from "@/sanity/lib/queries";
import { urlFor } from "@/sanity/lib/image";
import type { Project } from "@/sanity/lib/types";

export async function generateStaticParams() {
  const slugs =
    (await sanityFetch<string[]>({ query: projectSlugsQuery })) ?? [];
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await sanityFetch<Project | null>({
    query: projectBySlugQuery,
    params: { slug },
  });
  if (!project) return { title: "Work" };
  return {
    title: project.title,
    description: project.summary,
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await sanityFetch<Project | null>({
    query: projectBySlugQuery,
    params: { slug },
  });

  if (!project) notFound();

  return (
    <>
      <article>
        <header className="border-b border-line">
          <div className="container-page pt-16 pb-14 md:pt-24">
            <Link
              href="/work"
              className="text-sm font-medium text-muted hover:text-accent"
            >
              ← All work
            </Link>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted">
              {project.role && (
                <span className="font-semibold text-accent">{project.role}</span>
              )}
              {project.period && <span>{project.period}</span>}
            </div>
            <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
              {project.title}
            </h1>
            {project.summary && (
              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-soft">
                {project.summary}
              </p>
            )}
            {project.url && (
              <div className="mt-7">
                <Button href={project.url} variant="outline">
                  Visit site ↗
                </Button>
              </div>
            )}
          </div>
        </header>

        {project.coverImage?.asset && (
          <div className="container-page -mt-0 pt-12">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-paper-dim">
              <Image
                src={urlFor(project.coverImage)
                  .width(1600)
                  .height(900)
                  .fit("crop")
                  .auto("format")
                  .url()}
                alt={project.coverImage.alt || project.title}
                fill
                priority
                sizes="(max-width: 1200px) 100vw, 1152px"
                className="object-cover"
              />
            </div>
          </div>
        )}

        {project.metrics && project.metrics.length > 0 && (
          <div className="container-page">
            <div className="grid grid-cols-2 gap-8 border-b border-line py-14 sm:grid-cols-4">
              {project.metrics.map((m, i) => (
                <div key={i}>
                  <p className="text-3xl font-semibold tracking-tight sm:text-4xl">
                    {m.value}
                  </p>
                  <p className="mt-1 text-sm text-muted">{m.label}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {project.body && (
          <div className="container-page py-16">
            <div className="mx-auto max-w-2xl">
              <PortableText value={project.body} />
            </div>
          </div>
        )}
      </article>

      <CtaBand />
    </>
  );
}
