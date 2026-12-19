import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleStoryblokWebhook } from "./handler";

const ENV = {
  STORYBLOK_WEBHOOK_TOKEN: "webhook-token",
  STORYBLOK_MANAGEMENT_TOKEN: "management-token",
  STORYBLOK_REGION: "eu",
  PAGES_DEPLOY_HOOK_URL: "https://api.cloudflare.test/deploy-hook",
};

const STORY_URL = "https://mapi.storyblok.com/v1/spaces/123/stories/456";

const NEWS_PUBLISHED = {
  text: "The user published the story Hola",
  action: "published",
  space_id: 123,
  story_id: 456,
  story_uuid: "uuid",
  full_slug: "novedades/hola",
};

const NEWS_CONTENT = {
  _uid: "abc",
  component: "news",
  title: "Hola",
  content: { type: "doc", content: [] },
  media: [{ _uid: "def", component: "media_youtube", url: "x" }],
};

const fetchMock = vi.fn<typeof fetch>();

function webhookRequest(body: unknown, token: string | null = "webhook-token") {
  const url = new URL("https://site.test/api/storyblok-webhook");
  if (token !== null) url.searchParams.set("token", token);
  return new Request(url, {
    method: "POST",
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

function mockUpstream({
  content = NEWS_CONTENT as Record<string, unknown>,
  firstPublishedAt = "2026-12-19T10:05:33.000Z" as string | null,
  story = 200,
  update = 200,
  deploy = 200,
} = {}) {
  fetchMock.mockImplementation(async (url, init) => {
    if (url === ENV.PAGES_DEPLOY_HOOK_URL) {
      return new Response(null, { status: deploy });
    }
    if (init?.method === "PUT") return new Response("{}", { status: update });
    return Response.json(
      { story: { content, first_published_at: firstPublishedAt } },
      { status: story },
    );
  });
}

function callsTo(url: string) {
  return fetchMock.mock.calls.filter(([target]) =>
    String(target).startsWith(url),
  );
}

function updates() {
  return fetchMock.mock.calls
    .filter(([, init]) => init?.method === "PUT")
    .map(([url, init]) => ({
      url: String(url),
      headers: new Headers(init?.headers),
      body: JSON.parse(String(init?.body)),
    }));
}

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock);
  vi.spyOn(console, "error").mockImplementation(() => {});
  mockUpstream();
});

afterEach(() => {
  fetchMock.mockReset();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("handleStoryblokWebhook", () => {
  it.each([
    ["a missing token", null],
    ["a wrong token", "nope"],
    ["a token with a different length", "webhook-token-longer"],
  ])("rejects %s without calling any service", async (_label, token) => {
    const response = await handleStoryblokWebhook(
      webhookRequest(NEWS_PUBLISHED, token),
      ENV,
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ ok: false });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects every request when the webhook token isn't configured", async () => {
    const response = await handleStoryblokWebhook(
      webhookRequest(NEWS_PUBLISHED, ""),
      { ...ENV, STORYBLOK_WEBHOOK_TOKEN: undefined },
    );

    expect(response.status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails without calling any service when the Deploy Hook isn't configured", async () => {
    const response = await handleStoryblokWebhook(
      webhookRequest(NEWS_PUBLISHED),
      { ...ENV, PAGES_DEPLOY_HOOK_URL: undefined },
    );

    expect(response.status).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it.each([
    ["malformed JSON", "{"],
    ["a non-object body", "null"],
    ["a missing action", { ...NEWS_PUBLISHED, action: undefined }],
  ])("rejects %s without calling any service", async (_label, body) => {
    const response = await handleStoryblokWebhook(webhookRequest(body), ENV);

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("only rebuilds when a page outside the news folder is published", async () => {
    const response = await handleStoryblokWebhook(
      webhookRequest({ ...NEWS_PUBLISHED, full_slug: "proyecto" }),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(fetchMock).toHaveBeenCalledWith(ENV.PAGES_DEPLOY_HOOK_URL, {
      method: "POST",
    });
  });

  it("fills an empty publish date and republishes instead of rebuilding", async () => {
    const response = await handleStoryblokWebhook(
      webhookRequest(NEWS_PUBLISHED),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(callsTo(ENV.PAGES_DEPLOY_HOOK_URL)).toEqual([]);
    expect(callsTo(STORY_URL)).toHaveLength(2);
    expect(
      new Headers(callsTo(STORY_URL)[0]?.[1]?.headers).get("Authorization"),
    ).toBe("management-token");

    const [update] = updates();
    expect(update?.url).toBe(`${STORY_URL}?publish=1`);
    expect(update?.headers.get("Authorization")).toBe("management-token");
    expect(update?.body).toEqual({
      story: { content: { ...NEWS_CONTENT, publish_date: "2026-12-19 10:05" } },
    });
  });

  it("treats a blank publish date as empty", async () => {
    mockUpstream({ content: { ...NEWS_CONTENT, publish_date: "" } });

    await handleStoryblokWebhook(webhookRequest(NEWS_PUBLISHED), ENV);

    expect(updates()[0]?.body.story.content.publish_date).toBe(
      "2026-12-19 10:05",
    );
  });

  it("uses the current time when the story has no first publish date", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-20T08:30:59.000Z"));
    mockUpstream({ firstPublishedAt: null });

    await handleStoryblokWebhook(webhookRequest(NEWS_PUBLISHED), ENV);

    expect(updates()[0]?.body.story.content.publish_date).toBe(
      "2026-12-20 08:30",
    );
  });

  it("rebuilds without updating when the news already has a publish date", async () => {
    mockUpstream({
      content: { ...NEWS_CONTENT, publish_date: "2025-01-02 03:04" },
    });

    const response = await handleStoryblokWebhook(
      webhookRequest(NEWS_PUBLISHED),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(updates()).toEqual([]);
    expect(callsTo(ENV.PAGES_DEPLOY_HOOK_URL)).toHaveLength(1);
  });

  it("rebuilds without updating when the story isn't a news item", async () => {
    mockUpstream({ content: { ...NEWS_CONTENT, component: "page" } });

    await handleStoryblokWebhook(webhookRequest(NEWS_PUBLISHED), ENV);

    expect(updates()).toEqual([]);
    expect(callsTo(ENV.PAGES_DEPLOY_HOOK_URL)).toHaveLength(1);
  });

  it.each([
    "unpublished",
    "deleted",
    "moved",
  ])("only rebuilds when news is %s", async (action) => {
    const response = await handleStoryblokWebhook(
      webhookRequest({ ...NEWS_PUBLISHED, action }),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(callsTo(ENV.PAGES_DEPLOY_HOOK_URL)).toHaveLength(1);
  });

  it.each([
    ["the story can't be read", { story: 401 }],
    ["the update is rejected", { update: 422 }],
  ])("still rebuilds when %s", async (_label, upstream) => {
    mockUpstream(upstream);

    const response = await handleStoryblokWebhook(
      webhookRequest(NEWS_PUBLISHED),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(callsTo(ENV.PAGES_DEPLOY_HOOK_URL)).toHaveLength(1);
    expect(console.error).toHaveBeenCalled();
  });

  it("still rebuilds when the Management API is unreachable", async () => {
    fetchMock.mockImplementation(async (url) => {
      if (url === ENV.PAGES_DEPLOY_HOOK_URL) return new Response(null);
      throw new Error("network");
    });

    const response = await handleStoryblokWebhook(
      webhookRequest(NEWS_PUBLISHED),
      ENV,
    );

    expect(response.status).toBe(200);
    expect(callsTo(ENV.PAGES_DEPLOY_HOOK_URL)).toHaveLength(1);
  });

  it("still rebuilds when the management token isn't configured", async () => {
    const response = await handleStoryblokWebhook(
      webhookRequest(NEWS_PUBLISHED),
      { ...ENV, STORYBLOK_MANAGEMENT_TOKEN: undefined },
    );

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(callsTo(ENV.PAGES_DEPLOY_HOOK_URL)).toHaveLength(1);
    expect(console.error).toHaveBeenCalled();
  });

  it.each([
    [undefined, "https://mapi.storyblok.com/v1"],
    ["us", "https://api-us.storyblok.com/v1"],
    ["ca", "https://api-ca.storyblok.com/v1"],
    ["ap", "https://api-ap.storyblok.com/v1"],
  ])("reads the story from the %s region API", async (region, baseUrl) => {
    await handleStoryblokWebhook(webhookRequest(NEWS_PUBLISHED), {
      ...ENV,
      STORYBLOK_REGION: region,
    });

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      `${baseUrl}/spaces/123/stories/456`,
    );
  });

  it("reports a rejected Deploy Hook", async () => {
    mockUpstream({ deploy: 404 });

    const response = await handleStoryblokWebhook(
      webhookRequest({ ...NEWS_PUBLISHED, action: "unpublished" }),
      ENV,
    );

    expect(response.status).toBe(502);
    expect(await response.json()).toEqual({ ok: false });
  });

  it("reports an unreachable Deploy Hook", async () => {
    fetchMock.mockRejectedValue(new Error("network"));

    const response = await handleStoryblokWebhook(
      webhookRequest({ ...NEWS_PUBLISHED, action: "unpublished" }),
      ENV,
    );

    expect(response.status).toBe(502);
  });
});
