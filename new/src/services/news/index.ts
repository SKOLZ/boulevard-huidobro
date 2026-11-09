import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import type { ISbStoryData } from "storyblok-js-client";
import { getStoryblokClient } from "../../integrations/storyblok/client";
import { NEWS_TYPE, PER_PAGE } from "./constants";
import type { NewsStory } from "./types";

function toNewsStory(story: ISbStoryData): NewsStory {
  return {
    id: story.id,
    publishedAt: story.published_at,
    slug: story.slug,
    title: story.content.title,
    content: story.content.content,
    media: story.content.media,
    youtube_url: story.content.youtube_url,
  };
}

export const fetchNewsStories = createServerFn({ method: "GET" })
  .validator((data: { page: number }) => {
    const page = Number(data.page);
    return { page: Number.isInteger(page) && page > 0 ? page : 1 };
  })
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data }) => {
    const { data: payload, total } = await getStoryblokClient().getStories({
      content_type: NEWS_TYPE,
      per_page: PER_PAGE,
      page: data.page,
    });
    const totalPages = Math.ceil(total / PER_PAGE);

    const news = payload.stories.map(toNewsStory);
    return { news, totalPages };
  });

export const fetchNewsStory = createServerFn({ method: "GET" })
  .validator((data: { slug: string }) => data)
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data }) => {
    // The folder is organizational only, so match the slug across all folders.
    const { data: payload } = await getStoryblokClient().getStories({
      content_type: NEWS_TYPE,
      by_slugs: `*/${data.slug}`,
    });

    const story = payload.stories[0];
    return story ? toNewsStory(story) : null;
  });
