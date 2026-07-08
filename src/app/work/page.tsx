import type { Metadata } from "next";

import { Eyebrow } from "@/components/ui";
import { ProjectCard } from "@/components/ProjectCard";
import { CtaBand } from "@/components/CtaBand";
import { sanityFetch } from "@/sanity/lib/fetch";
import { projectsQuery } from "@/sanity/lib/queries";
import type { ProjectCard as ProjectCardType } from "@/sanity/lib/types";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Selected work from Mike Spadier — operating roles, fractional CMO engagements, and agency projects across brands like Onnit and Still Austin Whiskey Co.",
};

export default async function WorkPage() {
  const projects =
    (await sanityFetch<ProjectCardType[]>({
      query: projectsQuery,
    })) ?? [];

  return (
    <>
      <section className="border-b border-line">
        <div className="container-page pt-20 pb-16 md:pt-28">
          <Eyebrow>Work</Eyebrow>
          <h1 className="mt-5 max-w-3xl text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
            Two decades of building brands people are fanatical about.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">
            From operating as CMO to fractional engagements and agency work —
            here's a look at the companies and campaigns I've helped grow.
          </p>
        </div>
      </section>

      <section className="py-20">
        <div className="container-page">
          {projects.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <ProjectCard key={project._id} project={project} />
              ))}
            </div>
          ) : (
            <p className="text-muted">
              Work is being added — check back soon, or reach out directly.
            </p>
          )}
        </div>
      </section>

      <CtaBand />
    </>
  );
}
