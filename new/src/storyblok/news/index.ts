import { createServerFn } from "@tanstack/react-start";
import { setResponseHeader } from "@tanstack/react-start/server";
import {
  getStories,
  getStoryByFullSlug,
} from "../../integrations/storyblok/api";
import type { StoryblokStory } from "../../integrations/storyblok/api";
import {
  contentTypeTag,
  serverFnCacheHeaders,
  storyTag,
} from "../../integrations/storyblok/tags";
import type { NewsFields, NewsStory } from "./types";

// Storyblok folder `noticias`; the public route is `/novedades`, so the names
// deliberately differ.
const NEWS_FOLDER = "noticias";
const NEWS_TYPE = "news";

function toNewsStory(story: StoryblokStory): NewsStory {
  const fields = (story.content ?? {}) as NewsFields;
  return {
    id: story.id,
    publishedAt: story.published_at,
    slug: story.slug,
    title: fields.title,
    content: fields.content,
    media: fields.media,
    youtube_url: fields.youtube_url,
  };
}

// Page HTML and server-fn RPC responses are cached separately, so both must
// carry these tags for the webhook purge to reach both.
export function newsCacheTags(news: readonly NewsStory[]): string[] {
  return [contentTypeTag(NEWS_TYPE), ...news.map((item) => storyTag(item.id))];
}

function tagRpcResponse(tags: string[]): void {
  for (const [name, value] of Object.entries(serverFnCacheHeaders(tags))) {
    setResponseHeader(name, value);
  }
}

export const fetchNewsStories = createServerFn({ method: "GET" }).handler(
  async () => {
    // 100 is Storyblok's per_page ceiling; a larger page also drops the CDN
    // rate-limit tier, which the edge cache absorbs. A truncated page would
    // silently hide stories, so it is an error instead.
    const { stories, total } = await getStories({
      content_type: NEWS_TYPE,
      per_page: 100,
    });
    if (total > stories.length) {
      throw new Error(
        `Storyblok has ${total} news stories but returned ${stories.length}; add pagination to fetchNewsStories.`,
      );
    }

    const news = stories.map(toNewsStory);
    tagRpcResponse(newsCacheTags(news));
    return news;
  },
);

export const fetchNewsStory = createServerFn({ method: "GET" })
  .validator((data: { slug: string }) => data)
  .handler(async ({ data }) => {
    const story = await getStoryByFullSlug(`${NEWS_FOLDER}/${data.slug}`);
    if (!story) return null;

    const news = toNewsStory(story);
    tagRpcResponse(newsCacheTags([news]));
    return news;
  });
