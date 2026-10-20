import { createFileRoute } from "@tanstack/react-router";
import { purgeTags } from "../../integrations/cloudflare/purge";
import { contentTypeTag, storyTag } from "../../integrations/storyblok/tags";

// Every webhook response must be uncacheable: a cached 200 or 401 would keep
// being replayed and the purge would silently stop happening.
function uncached(body: BodyInit | Response, status = 200): Response {
  const response =
    body instanceof Response ? body : new Response(body, { status });
  response.headers.set("Cache-Control", "no-store");
  return response;
}

// Storyblok webhook target. Configure it in Storyblok with
// `?token=<STORYBLOK_WEBHOOK_SECRET>`; the URL is only visible in the Storyblok
// settings, which is what makes it safe to carry the secret there. Storyblok
// does not sign webhooks, so this shared secret is the only authentication.
export const Route = createFileRoute("/api/storyblok-webhook")({
  server: {
    handlers: {
      // Without this, a GET would fall through to the SSR handler and return
      // the app shell with a 200, which is both misleading and cacheable.
      GET: () =>
        new Response("Method not allowed. POST only.", {
          status: 405,
          headers: { Allow: "POST", "Cache-Control": "no-store" },
        }),

      POST: async ({ request }) => {
        if (typeof process === "undefined" || !process.env) {
          return uncached("Server only.", 404);
        }

        const expected = process.env.STORYBLOK_WEBHOOK_SECRET;
        if (!expected) {
          console.error(
            "STORYBLOK_WEBHOOK_SECRET is not set; rejecting webhook.",
          );
          return uncached("Webhook secret is not configured.", 503);
        }

        const provided = new URL(request.url).searchParams.get("token");
        if (provided !== expected) {
          return uncached("Unauthorized", 401);
        }

        let payload: {
          action?: string;
          story_id?: number;
          content_type?: { name?: string } | string;
          slug?: string;
        };
        try {
          payload = await request.json();
        } catch {
          return uncached("Invalid JSON body.", 400);
        }

        const contentType =
          typeof payload.content_type === "string"
            ? payload.content_type
            : payload.content_type?.name;

        const tags: string[] = [];
        if (payload.story_id != null) {
          tags.push(storyTag(payload.story_id));
        }
        if (contentType) {
          // Purging the content type also invalidates listings such as the
          // news index, which embed the story's title and excerpt.
          tags.push(contentTypeTag(contentType));
        }

        if (tags.length === 0) {
          return uncached(
            "Nothing to purge: no story_id or content_type.",
            400,
          );
        }

        try {
          await purgeTags(tags);
        } catch (error) {
          console.error("Cache purge failed", error);
          return uncached("Cache purge failed.", 502);
        }

        return uncached(Response.json({ revalidated: true, tags }));
      },
    },
  },
});
