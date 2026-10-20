// Cache invalidation triggered by the Storyblok webhook. Two mechanisms, in
// order:
//
// 1. `cache.purge()` from `cloudflare:workers` — the Worker purges its own
//    cache, so no Cloudflare credentials exist anywhere. As of wrangler 4.142
//    / workerd 1.20260926 the `cache` export exists but is an empty object, so
//    `cache.purge` is undefined and this path is skipped; it should start
//    working on its own once the runtime ships it.
// 2. The zone purge API (`POST /zones/{zoneId}/purge_cache`) — works today,
//    but requires a custom domain on a Cloudflare zone (a `*.workers.dev` URL
//    is not a zone, so tag purging cannot reach it) plus the
//    `CLOUDFLARE_ZONE_ID` / `CLOUDFLARE_API_TOKEN` Worker secrets (Cache Purge
//    permission only).
//
// Both paths purge the same `Cache-Tag` values set by `cacheHeaders`, so
// nothing else in the app has to care which one ran.

export async function purgeTags(tags: readonly string[]): Promise<void> {
  const cleaned = [
    ...new Set(tags.map((tag) => tag.replace(/[^!-~]/g, "-"))),
  ].filter(Boolean);

  if (cleaned.length === 0) {
    throw new Error("purgeTags called with no usable tags.");
  }

  if (await tryNativePurge(cleaned)) return;
  await purgeViaZoneApi(cleaned);
}

// Returns true when the native purge handled it, false when it is unavailable
// so the caller can fall back; a genuine API failure still throws.
async function tryNativePurge(tags: string[]): Promise<boolean> {
  let cache: {
    purge?: (opts: { tags: string[] }) => Promise<{ success: boolean }>;
  };
  try {
    ({ cache } = await import("cloudflare:workers"));
  } catch {
    return false;
  }

  if (typeof cache?.purge !== "function") return false;

  const result = await cache.purge({ tags });
  if (!result.success) {
    throw new Error(`Native cache purge rejected: ${JSON.stringify(result)}`);
  }
  return true;
}

async function purgeViaZoneApi(tags: string[]): Promise<void> {
  if (typeof process === "undefined" || !process.env) {
    throw new Error(
      "Cannot purge: no Cloudflare credentials available outside the Worker runtime.",
    );
  }

  const zoneId = process.env.CLOUDFLARE_ZONE_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!zoneId || !apiToken) {
    throw new Error(
      "Cannot purge the cache: the native Workers cache API is not available in this runtime yet, and CLOUDFLARE_ZONE_ID / CLOUDFLARE_API_TOKEN are not set. " +
        "Add them as Worker secrets (`wrangler secret put`), and serve the site from a custom domain on a Cloudflare zone — a *.workers.dev URL cannot be tag-purged.",
    );
  }

  const response = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ tags }),
    },
  );

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(
      `Cloudflare purge_cache failed with ${response.status}: ${body.slice(0, 300)}`,
    );
  }
}
