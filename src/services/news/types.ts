import type { Media } from "#/services/media/types";
import type { News } from "#storyblok/components";

type NewsStoryBase = {
  id: number;
  publishedAt: string | null;
  slug: string;
  title: string;
  media: Media | null;
};

export type NewsSummary = NewsStoryBase & {
  excerpt: string;
};

export type NewsDetail = NewsStoryBase & {
  content: News["content"];
  description: string;
};
