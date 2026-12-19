import { renderRichText } from "@storyblok/richtext";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import type { ISbStoryData } from "storyblok-js-client";
import { getStoryblokClient } from "#/integrations/storyblok/client";
import { htmlToDescription, htmlToText } from "#/utils/rich-text";
import { fromStoryblokDate } from "#/utils/storyblok-date";
import type { News } from "#storyblok/components";
import {
  DESCRIPTION_MAX_LENGTH,
  EXCERPT_MAX_LENGTH,
  NEWS_FOLDER,
  NEWS_TYPE,
  PER_PAGE,
} from "./constants";
import { resolveNewsMedia } from "./media";
import type { NewsDetail, NewsSummary } from "./types";

type NewsStory = ISbStoryData<News>;

async function toNewsStoryBase(story: NewsStory) {
  return {
    id: story.id,
    publishedAt:
      fromStoryblokDate(story.content.publish_date) ??
      story.first_published_at ??
      null,
    slug: story.slug,
    title: story.content.title,
    media: await resolveNewsMedia(story.content),
  };
}

async function toNewsSummary(story: NewsStory): Promise<NewsSummary> {
  const html = renderRichText(story.content.content);
  return {
    ...(await toNewsStoryBase(story)),
    excerpt: htmlToText(html, EXCERPT_MAX_LENGTH),
  };
}

async function toNewsDetail(story: NewsStory): Promise<NewsDetail> {
  const { content } = story.content;
  return {
    ...(await toNewsStoryBase(story)),
    content,
    description: htmlToDescription(
      renderRichText(content),
      DESCRIPTION_MAX_LENGTH,
    ),
  };
}

const SLUG_PATTERN = /^[a-z0-9_-]+$/i;

export const fetchNewsStories = createServerFn({ method: "GET" })
  .validator((data: { page: number }) => {
    if (!Number.isInteger(data.page) || data.page < 1) {
      throw new Error(`Invalid news page: ${data.page}`);
    }
    return data;
  })
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data }) => {
    const { data: payload, total } = await getStoryblokClient().getStories({
      content_type: NEWS_TYPE,
      starts_with: `${NEWS_FOLDER}/`,
      // Storyblok dates have minute precision, so ties fall back to the exact time.
      sort_by: "content.publish_date:desc,first_published_at:desc",
      per_page: PER_PAGE,
      page: data.page,
    });
    const totalPages = Math.ceil(total / PER_PAGE);

    const news = await Promise.all(
      (payload.stories as NewsStory[]).map(toNewsSummary),
    );
    return { news, totalPages };
  });

// Storyblok types custom link attributes as `unknown`, but the rich text is plain JSON.
export const fetchNewsStory = createServerFn({
  method: "GET",
  strict: { output: false },
})
  .validator((data: { slug: string }) => {
    if (!SLUG_PATTERN.test(data.slug)) {
      throw new Error(`Invalid news slug: ${data.slug}`);
    }
    return data;
  })
  .middleware([staticFunctionMiddleware])
  .handler(async ({ data }) => {
    const { data: payload } = await getStoryblokClient().getStories({
      content_type: NEWS_TYPE,
      by_slugs: `${NEWS_FOLDER}/${data.slug}`,
    });

    const story = payload.stories[0] as NewsStory | undefined;
    return story ? toNewsDetail(story) : null;
  });
