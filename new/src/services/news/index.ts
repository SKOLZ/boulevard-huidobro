import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import type { ISbError, ISbStoryData } from "storyblok-js-client";
import { getStoryblokClient } from "../../integrations/storyblok/client";
import { NEWS_FOLDER, NEWS_TYPE, PER_PAGE } from "./constants";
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

function isNotFoundError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "status" in error &&
    (error as ISbError).status === 404
  );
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
    try {
      const { data: payload } = await getStoryblokClient().getStory(
        `${NEWS_FOLDER}/${data.slug}`,
      );
      return toNewsStory(payload.story);
    } catch (error) {
      if (isNotFoundError(error)) return null;
      throw error;
    }
  });
