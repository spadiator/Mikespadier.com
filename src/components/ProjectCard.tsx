import Image from "next/image";
import Link from "next/link";

import { urlFor } from "@/sanity/lib/image";
import type { ProjectCard as ProjectCardType } from "@/sanity/lib/types";

const CATEGORY_LABELS: Record<string, string> = {
  operating: "Operating Role",
  advisory: "Fractional / Advisory",
  agency: "Agency",
};

export function ProjectCard({ project }: { project: ProjectCardType }) {
  return (
    <Link
      href={`/work/${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-paper transition-all duration-300 hover:-translate-y-1 hover:border-ink/30 hover:shadow-[0_16px_40px_-24px_rgba(22,21,15,0.45)]"
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-paper-dim">
        {project.coverImage?.asset ? (
          <Image
            src={urlFor(project.coverImage)
              .width(900)
              .height(560)
              .fit("crop")
              .auto("format")
              .url()}
            alt={project.coverImage.alt || project.title}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-5xl text-line">
            ♠
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-3 text-xs text-muted">
          {project.category && (
            <span className="font-semibold uppercase tracking-wider text-accent">
              {CATEGORY_LABELS[project.category] || project.category}
            </span>
          )}
          {project.period && <span>{project.period}</span>}
        </div>
        <h3 className="mt-3 text-xl font-semibold tracking-tight">
          {project.title}
        </h3>
        {project.role && (
          <p className="mt-1 text-sm font-medium text-ink-soft">
            {project.role}
          </p>
        )}
        {project.summary && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
            {project.summary}
          </p>
        )}
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-ink transition-colors group-hover:text-accent">
          View case
          <span className="transition-transform group-hover:translate-x-1">
            →
          </span>
        </span>
      </div>
    </Link>
  );
}
