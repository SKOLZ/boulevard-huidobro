import { toStoryblokDate } from "../../utils/storyblok-date";
import { NEWS_FOLDER, NEWS_TYPE } from "../news/constants";

const MANAGEMENT_API_URLS: Record<string, string> = {
  eu: "https://mapi.storyblok.com/v1",
  us: "https://api-us.storyblok.com/v1",
  ca: "https://api-ca.storyblok.com/v1",
  ap: "https://api-ap.storyblok.com/v1",
};

export type StoryblokWebhookEnv = {
  STORYBLOK_WEBHOOK_TOKEN?: string;
  STORYBLOK_MANAGEMENT_TOKEN?: string;
  STORYBLOK_REGION?: string;
  PAGES_DEPLOY_HOOK_URL?: string;
};

type WebhookPayload = {
  action: string;
  space_id?: number | string;
  story_id?: number | string;
  full_slug?: string;
};

type ManagedStory = {
  content?: { component?: string; publish_date?: string };
  first_published_at?: string | null;
};

export async function handleStoryblokWebhook(
  request: Request,
  env: StoryblokWebhookEnv,
): Promise<Response> {
  const token = new URL(request.url).searchParams.get("token");
  const expected = env.STORYBLOK_WEBHOOK_TOKEN;
  if (!expected || !token || !(await isSameSecret(token, expected))) {
    return reply(401);
  }

  const deployHookUrl = env.PAGES_DEPLOY_HOOK_URL;
  if (!deployHookUrl) {
    console.error("Storyblok webhook: PAGES_DEPLOY_HOOK_URL is not set");
    return reply(500);
  }

  const payload = parsePayload(await request.json().catch(() => null));
  if (!payload) return reply(400);

  // The republish fires another `published` webhook, which then builds.
  if (isNewsPublish(payload) && (await fillPublishDate(payload, env))) {
    return reply(200);
  }

  try {
    const response = await fetch(deployHookUrl, { method: "POST" });
    if (response.ok) return reply(200);
    console.error(
      `Storyblok webhook: Deploy Hook responded ${response.status}`,
    );
  } catch (error) {
    console.error("Storyblok webhook: Deploy Hook request failed", error);
  }
  return reply(502);
}

function reply(status: number) {
  return Response.json({ ok: status === 200 }, { status });
}

// Compares digests so the comparison time doesn't depend on the token.
async function isSameSecret(received: string, expected: string) {
  const [a, b] = await Promise.all([digest(received), digest(expected)]);
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= (a[i] ?? 0) ^ (b[i] ?? 0);
  return difference === 0;
}

async function digest(value: string) {
  const bytes = new TextEncoder().encode(value);
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
}

function parsePayload(body: unknown): WebhookPayload | null {
  if (typeof body !== "object" || body === null) return null;
  const payload = body as Partial<WebhookPayload>;
  return typeof payload.action === "string"
    ? (payload as WebhookPayload)
    : null;
}

function isNewsPublish({ action, full_slug }: WebhookPayload) {
  return (
    action === "published" &&
    typeof full_slug === "string" &&
    full_slug.startsWith(`${NEWS_FOLDER}/`)
  );
}

async function fillPublishDate(
  { space_id, story_id }: WebhookPayload,
  env: StoryblokWebhookEnv,
): Promise<boolean> {
  const token = env.STORYBLOK_MANAGEMENT_TOKEN;
  const baseUrl = MANAGEMENT_API_URLS[env.STORYBLOK_REGION ?? "eu"];
  if (!token || !baseUrl || space_id == null || story_id == null) {
    console.error(
      "Storyblok webhook: can't fill publish_date (check STORYBLOK_MANAGEMENT_TOKEN, STORYBLOK_REGION, and the payload)",
    );
    return false;
  }

  const storyUrl = `${baseUrl}/spaces/${space_id}/stories/${story_id}`;
  const headers = { Authorization: token, "Content-Type": "application/json" };

  try {
    const read = await fetch(storyUrl, { headers });
    if (!read.ok) {
      console.error(
        `Storyblok webhook: reading the story responded ${read.status}`,
      );
      return false;
    }
    const { story } = (await read.json()) as { story: ManagedStory };
    const content = story.content;
    if (content?.component !== NEWS_TYPE || content.publish_date) return false;

    // The Management API replaces `content` as a whole, so send every field.
    const update = await fetch(`${storyUrl}?publish=1`, {
      method: "PUT",
      headers,
      body: JSON.stringify({
        story: {
          content: {
            ...content,
            publish_date: toStoryblokDate(story.first_published_at),
          },
        },
      }),
    });
    if (update.ok) return true;
    console.error(
      `Storyblok webhook: updating the story responded ${update.status}`,
    );
  } catch (error) {
    console.error("Storyblok webhook: Management API request failed", error);
  }
  return false;
}
