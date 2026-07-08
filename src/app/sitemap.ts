import type { MetadataRoute } from "next";

import { sanityFetch } from "@/sanity/lib/fetch";
import { projectSlugsQuery } from "@/sanity/lib/queries";

const BASE_URL = "https://mikespadier.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/work", "/fractional-cmo", "/about"].map(
    (path) => ({
      url: `${BASE_URL}${path}`,
      lastModified: new Date(),
    })
  );

  let projectRoutes: MetadataRoute.Sitemap = [];
  try {
    const slugs =
      (await sanityFetch<string[]>({ query: projectSlugsQuery })) ?? [];
    projectRoutes = slugs.map((slug) => ({
      url: `${BASE_URL}/work/${slug}`,
      lastModified: new Date(),
    }));
  } catch {
    // Dataset not configured yet — ship static routes only.
  }

  return [...staticRoutes, ...projectRoutes];
}
