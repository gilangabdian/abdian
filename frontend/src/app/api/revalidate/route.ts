import { revalidatePath, revalidateTag } from "next/cache";
import { NextRequest, NextResponse } from "next/server";

type PathTarget = { path: string; type?: "page" | "layout" };

const TAG_TO_PATHS: Record<string, PathTarget[]> = {
  blogs: [
    { path: "/blogs" },
    { path: "/blogs/[slug]", type: "page" },
    { path: "/notes" },
    { path: "/sitemap.xml" },
  ],
  artworks: [{ path: "/artworks" }],
  photos: [{ path: "/photos" }],
  profile: [{ path: "/" }, { path: "/about" }],
  "about-page": [{ path: "/about" }],
  projects: [
    { path: "/" },
    { path: "/projects" },
    { path: "/projects/[slug]", type: "page" },
    { path: "/sitemap.xml" },
  ],
  certificates: [{ path: "/" }, { path: "/certificates" }],
  skills: [{ path: "/" }],
  experiences: [{ path: "/" }],
  contacts: [{ path: "/" }],
};

/**
 * POST /api/revalidate
 *
 * On-demand revalidation endpoint called by the Laravel backend.
 * Invalidates BOTH the Next.js Data Cache (revalidateTag) AND the
 * Full Route Cache / Vercel Edge ISR pages (revalidatePath) so public
 * pages reflect admin edits immediately.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tag, secret } = body;

    if (!process.env.REVALIDATION_SECRET || secret !== process.env.REVALIDATION_SECRET) {
      return NextResponse.json({ message: "Invalid secret" }, { status: 401 });
    }

    if (!tag || typeof tag !== "string") {
      return NextResponse.json({ message: "Tag is required and must be a string" }, { status: 400 });
    }

    // 1. Immediately expire Data Cache entries tagged with `tag`
    revalidateTag(tag, { expire: 0 });

    // 2. Also purge the Full Route Cache / Vercel Edge static pages mapped to `tag`
    const revalidatedPaths: string[] = [];
    const mappedPaths = TAG_TO_PATHS[tag] ?? [];
    for (const target of mappedPaths) {
      if (target.type) {
        revalidatePath(target.path, target.type);
      } else {
        revalidatePath(target.path);
      }
      revalidatedPaths.push(target.path);
    }

    // Handle specific slug tags such as `blog-<slug>` or `project-<slug>`
    if (tag.startsWith("blog-")) {
      const slugPath = `/blogs/${tag.slice("blog-".length)}`;
      revalidatePath(slugPath);
      revalidatedPaths.push(slugPath);
    } else if (tag.startsWith("project-")) {
      const slugPath = `/projects/${tag.slice("project-".length)}`;
      revalidatePath(slugPath);
      revalidatedPaths.push(slugPath);
    }

    return NextResponse.json({
      revalidated: true,
      tag,
      paths: revalidatedPaths,
      now: Date.now(),
    });
  } catch (error) {
    console.error("Revalidation API error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
