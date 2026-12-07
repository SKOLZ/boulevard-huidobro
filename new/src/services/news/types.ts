import type { News } from "#storyblok/components";

export type NewsMediaBlock = NonNullable<News["media"]>[number];

export type NewsMedia =
  | { kind: "youtube"; youtubeId: string }
  | { kind: "video"; src: string }
  | { kind: "image"; src: string; alt: string };

type NewsStoryBase = {
  id: number;
  publishedAt: string | null;
  slug: string;
  title: string;
  media: NewsMedia | null;
};

export type NewsSummary = NewsStoryBase & {
  excerpt: string;
};

export type NewsDetail = NewsStoryBase & {
  content: News["content"];
  description: string;
};
