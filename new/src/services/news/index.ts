import { renderRichText } from "@storyblok/richtext";
import { createServerFn } from "@tanstack/react-start";
import { staticFunctionMiddleware } from "@tanstack/start-static-server-functions";
import type { ISbStoryData } from "storyblok-js-client";
import { getStoryblokClient } from "../../integrations/storyblok/client";
import { htmlToText } from "../../utils/rich-text";
import {
  DESCRIPTION_MAX_LENGTH,
  DETAIL_IMAGE,
  EXCERPT_MAX_LENGTH,
  NEWS_TYPE,
  PER_PAGE,
} from "./constants";
import type { NewsDetail, NewsSummary } from "./types";

function toNewsStoryBase(story: ISbStoryData) {
  return {
    id: story.id,
    publishedAt: story.first_published_at ?? null,
    slug: story.slug,
    title: story.content.title,
    media: story.content.media,
    youtube_url: story.content.youtube_url,
  };
}

function toNewsSummary(story: ISbStoryData): NewsSummary {
  const html = renderRichText(story.content.content);
  return {
    ...toNewsStoryBase(story),
    excerpt: htmlToText(html, EXCERPT_MAX_LENGTH),
  };
}

function toDescription(html: string): string {
  const text = htmlToText(html, DESCRIPTION_MAX_LENGTH + 1).replace(
    /\s+/g,
    " ",
  );
  if (text.length <= DESCRIPTION_MAX_LENGTH) return text;
  const lastSpace = text.lastIndexOf(" ", DESCRIPTION_MAX_LENGTH);
  const cut = text.slice(0, lastSpace > 0 ? lastSpace : DESCRIPTION_MAX_LENGTH);
  return `${cut.replace(/[,;:.]$/, "")}…`;
}

function toNewsDetail(story: ISbStoryData): NewsDetail {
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
    description: toDescription(html),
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
      version: "published",
      sort_by: "first_published_at:desc",
      per_page: PER_PAGE,
      page: data.page,
    });
    const totalPages = Math.ceil(total / PER_PAGE);

    const news = payload.stories.map(toNewsSummary);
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
    // The folder is organizational only, so match the slug across all folders.
    const { data: payload } = await getStoryblokClient().getStories({
      content_type: NEWS_TYPE,
      version: "published",
      by_slugs: `*/${data.slug}`,
    });

    const story = payload.stories[0];
    return story ? toNewsDetail(story) : null;
  });
