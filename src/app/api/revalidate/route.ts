import { revalidatePath } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

/**
 * Sanity webhook target. In sanity.io/manage add a webhook pointing at
 * https://mikespadier.com/api/revalidate?secret=YOUR_SECRET so published
 * edits refresh the site immediately instead of waiting for the 60s window.
 * Set SANITY_REVALIDATE_SECRET in your environment to match.
 */
export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get("secret");
  if (
    !process.env.SANITY_REVALIDATE_SECRET ||
    secret !== process.env.SANITY_REVALIDATE_SECRET
  ) {
    return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
  }

  // Refresh every rendered route. The site is small, so a full sweep is cheap.
  for (const path of ["/", "/work", "/fractional-cmo", "/about"]) {
    revalidatePath(path);
  }
  revalidatePath("/work/[slug]", "page");

  return NextResponse.json({ revalidated: true, now: Date.now() });
}
