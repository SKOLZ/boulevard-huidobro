// Edge cache tagging for Cloudflare Workers — the Workers equivalent of
// Next.js `unstable_cache` + `revalidateTag`: responses carry `Cache-Tag`
// headers and the Storyblok webhook calls `cache.purge({ tags })` to drop
// them. The Worker purges its own cache, so no Cloudflare API token or zone id
// is needed for that path. `cache.purge()` is scoped to the calling
// entrypoint; this app has a single Worker, so a purge from the webhook reaches
// every cached response.

/** One year. The webhook is the intended invalidation mechanism. */
const EDGE_TTL_SECONDS = 31_536_000;

// Browsers get `max-age=0` so they always revalidate: a new deploy is picked
// up immediately, while the edge keeps serving hits for a year.
const BROWSER_CACHE_CONTROL = "public, max-age=0, must-revalidate";

// `story_id` rather than the slug: the webhook payload always carries the id,
// and a slug can be edited.
export function storyTag(storyId: number | string): string {
  return `sb-story-${storyId}`;
}

// Covers every story of a content type so a single edit can also invalidate
// listings of that type (e.g. the news index).
export function contentTypeTag(contentType: string): string {
  return `sb-content-${contentType}`;
}

// Cloudflare requires printable ASCII with no spaces and rejects the whole
// header if one tag is malformed, so sanitising lives here rather than at each
// call site.
function sanitiseTags(tags: readonly (string | number)[]): string {
  return [...new Set(tags.map(String))]
    .map((tag) => tag.replace(/[^!-~]/g, "-"))
    .join(",");
}

// `Cache-Tag` is consumed and stripped by Cloudflare before the response
// reaches the browser, so tagging costs the client nothing.
export function cacheHeaders(
  tags: readonly (string | number)[],
): Record<string, string> {
  return {
    "Cache-Control": BROWSER_CACHE_CONTROL,
    "Cloudflare-CDN-Cache-Control": `max-age=${EDGE_TTL_SECONDS}`,
    "Cache-Tag": sanitiseTags(tags),
  };
}

// RPC responses are cached separately from page HTML; without these tags a
// purge would leave stale content on client-side navigations.
export function serverFnCacheHeaders(
  tags: readonly (string | number)[],
): Record<string, string> {
  if (tags.length === 0) return {};
  return cacheHeaders(tags);
}

export { EDGE_TTL_SECONDS, BROWSER_CACHE_CONTROL };
