export const DEFAULT_REVALIDATE_SECONDS = 3600; // 1 hour fallback TTL (paired with on-demand /api/revalidate)

const isServerRuntime = () =>
  typeof window === "undefined" &&
  process.env.NEXT_PHASE !== "phase-production-build";

/**
 * Fetches a public API endpoint with Next.js ISR caching, timeout protection,
 * and anti-cache-poisoning semantics:
 * - During server runtime ISR, 5xx responses and network/timeout errors throw
 *   so Vercel keeps serving the previous healthy cached page (stale-if-error).
 * - 4xx responses (e.g. 404 not found), browser calls, and static build-time
 *   fetches return `fallback` safely.
 */
export async function publicFetch<T>(
  url: string,
  tags: string[],
  fallback: T,
  revalidate: number = DEFAULT_REVALIDATE_SECONDS
): Promise<T> {
  try {
    const res = await fetch(url, {
      next: { revalidate, tags },
      signal: AbortSignal.timeout(10000),
    });

    if (!res.ok) {
      if (res.status >= 500 && isServerRuntime()) {
        throw new Error(`Upstream API returned ${res.status} for ${url}`);
      }
      return fallback;
    }

    const json = await res.json();
    return (json?.data !== undefined ? json.data : json) as T;
  } catch (error) {
    console.error(`Failed to fetch ${url}`, error);
    if (isServerRuntime()) {
      throw error;
    }
    return fallback;
  }
}
