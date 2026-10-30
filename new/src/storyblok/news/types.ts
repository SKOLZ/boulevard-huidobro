import type { StoryblokRichTextDoc } from "@storyblok/richtext";

export type NewsMedia = {
  filename: string;
  alt?: string | null;
};

export type NewsFields = {
  title?: string;
  content?: StoryblokRichTextDoc;
  media?: string | NewsMedia | null;
  youtube_url?: string;
};

export type NewsStory = {
  id: number;
  publishedAt: string | null;
  slug: string;
  title?: string;
  content?: StoryblokRichTextDoc;
  media?: string | NewsMedia | null;
  youtube_url?: string;
};
