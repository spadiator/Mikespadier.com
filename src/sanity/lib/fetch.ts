import type { QueryParams } from "next-sanity";

import { client } from "./client";

/**
 * Thin wrapper around the Sanity client with Next.js caching + tag-based
 * revalidation. Content is cached at the edge and refreshed on a short
 * interval; wire a webhook to `/api/revalidate` later for instant updates.
 */
export async function sanityFetch<T>({
  query,
  params = {},
  tags = [],
  revalidate = 60,
}: {
  query: string;
  params?: QueryParams;
  tags?: string[];
  revalidate?: number | false;
}): Promise<T | null> {
  try {
    return await client.fetch<T>(query, params, {
      next: {
        revalidate: tags.length ? false : revalidate,
        tags,
      },
    });
  } catch (err) {
    // Degrade gracefully: during a build with no live dataset, or before the
    // dataset is seeded, return null so pages fall back to their defaults
    // instead of throwing a 500.
    console.warn(
      `[sanityFetch] query failed, falling back to null: ${
        err instanceof Error ? err.message : String(err)
      }`
    );
    return null;
  }
}
