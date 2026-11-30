export type NewsMedia = {
  filename: string;
  alt?: string | null;
};

type NewsStoryBase = {
  id: number;
  publishedAt: string | null;
  slug: string;
  title?: string;
  media?: string | NewsMedia | null;
  youtube_url?: string;
};

export type NewsSummary = NewsStoryBase & {
  excerpt: string;
};

export type NewsDetail = NewsStoryBase & {
  html: string;
  description: string;
};
