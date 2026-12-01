import { renderRichText } from "@storyblok/richtext";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import type { ISbStoryData } from "storyblok-js-client";
import { getStoryblokClient } from "#/integrations/storyblok/client";
import { resolveNewsMedia } from "#/utils/media";
import { htmlToDescription, htmlToText } from "#/utils/rich-text";
import type { News } from "#storyblok/components";
import {
  DESCRIPTION_MAX_LENGTH,
  DETAIL_IMAGE,
  EXCERPT_MAX_LENGTH,
  NEWS_FOLDER,
  NEWS_TYPE,
  PER_PAGE,
} from "./constants";
import type { NewsDetail, NewsSummary } from "./types";

type NewsStory = ISbStoryData<News>;

function toNewsStoryBase(story: NewsStory) {
  return {
    id: story.id,
    publishedAt: story.first_published_at ?? null,
    slug: story.slug,
    title: story.content.title,
    media: resolveNewsMedia(story.content.media?.[0], story.content.title),
  };
}

function toNewsSummary(story: NewsStory): NewsSummary {
  const html = renderRichText(story.content.content);
  return {
    ...toNewsStoryBase(story),
    excerpt: htmlToText(html, EXCERPT_MAX_LENGTH),
  };
}

function toNewsDetail(story: NewsStory): NewsDetail {
  const html = renderRichText(story.content.content, {
    optimizeImage: {
      loading: "lazy",
      filters: { format: "webp", quality: 75 },
      srcset: DETAIL_IMAGE.widths,
      sizes: [DETAIL_IMAGE.sizes],
    },
  });
  return {
    ...toNewsStoryBase(story),
    html,
    description: htmlToDescription(html, DESCRIPTION_MAX_LENGTH),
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
      version: "published",
      sort_by: "first_published_at:desc",
      per_page: PER_PAGE,
      page: data.page,
    });
    const totalPages = Math.ceil(total / PER_PAGE);

    const news = (payload.stories as NewsStory[]).map(toNewsSummary);
    return { news, totalPages };
  });

export const fetchNewsStory = createServerFn({ method: "GET" })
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
      version: "published",
      by_slugs: `${NEWS_FOLDER}/${data.slug}`,
    });

    const story = payload.stories[0] as NewsStory | undefined;
    return story ? toNewsDetail(story) : null;
  });
