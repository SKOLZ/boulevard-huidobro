// Server-only Storyblok CDA client. The env is read inside these functions,
// never at module scope: on Workers the environment is injected per request,
// and a module-scope read would also risk inlining the token into the client
// bundle if this module ever leaked there.

const REGIONS = ["eu", "us", "ca", "ap", "cn"] as const;
type Region = (typeof REGIONS)[number];

const BASE_URLS: Record<Region, string> = {
  eu: "https://api.storyblok.com/v2/cdn",
  us: "https://api-us.storyblok.com/v2/cdn",
  ca: "https://api-ca.storyblok.com/v2/cdn",
  ap: "https://api-ap.storyblok.com/v2/cdn",
  cn: "https://app.storyblokchina.cn/v2/cdn",
};

export type StoryblokStory = {
  id: number;
  name: string;
  slug: string;
  full_slug: string;
  published_at: string | null;
  content: Record<string, unknown>;
};

function cdaUrl(path: string): URL {
  // Fail with a pointed message rather than a bare ReferenceError: reaching
  // this branch means a server-only call leaked into the client bundle.
  if (typeof process === "undefined" || !process.env) {
    throw new Error(
      "Storyblok requests must go through a createServerFn handler.",
    );
  }

  const accessToken = process.env.STORYBLOK_TOKEN;
  if (!accessToken) {
    throw new Error(
      "STORYBLOK_TOKEN is not set. Add it to new/.env for local dev, and run `wrangler secret put STORYBLOK_TOKEN` for production.",
    );
  }

  const region = process.env.STORYBLOK_REGION ?? "eu";
  if (!REGIONS.includes(region as Region)) {
    throw new Error(
      `STORYBLOK_REGION must be one of ${REGIONS.join(", ")}, got "${region}".`,
    );
  }

  const url = new URL(`${BASE_URLS[region as Region]}/${path}`);
  url.searchParams.set("token", accessToken);
  url.searchParams.set("version", "published");
  // Without this, nested bloks arrive as UUIDs instead of objects.
  url.searchParams.set("resolve_relations", "story");
  return url;
}

function requestFailed(response: Response, url: URL): Error {
  return new Error(
    `Storyblok request failed with ${response.status} ${response.statusText} for ${url.pathname}.`,
  );
}

export async function getStoryByFullSlug(
  fullSlug: string,
): Promise<StoryblokStory | null> {
  const url = cdaUrl(`stories/${fullSlug}`);
  const response = await fetch(url);
  if (response.status === 404) return null;
  if (!response.ok) throw requestFailed(response, url);

  const payload = (await response.json()) as { story?: StoryblokStory | null };
  return payload.story ?? null;
}

export async function getStories(params: {
  content_type?: string;
  per_page?: number;
}): Promise<{ stories: StoryblokStory[]; total: number }> {
  const url = cdaUrl("stories");
  if (params.content_type) {
    url.searchParams.set("content_type", params.content_type);
  }
  if (params.per_page !== undefined) {
    url.searchParams.set("per_page", String(params.per_page));
  }

  const response = await fetch(url);
  if (!response.ok) throw requestFailed(response, url);

  const payload = (await response.json()) as {
    stories?: StoryblokStory[];
    total?: number;
  };
  const stories = payload.stories;
  if (!stories) {
    throw new Error(
      "Storyblok returned no `stories` array. Check the content type name and the API response shape.",
    );
  }

  const total = typeof payload.total === "number" ? payload.total : stories.length;
  return { stories, total };
}
