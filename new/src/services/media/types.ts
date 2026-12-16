import type { MediaPage } from "#storyblok/components";

export type MediaBlock = NonNullable<MediaPage["items"]>[number];

export type Media =
  | { kind: "youtube"; youtubeId: string; thumbnail?: string }
  | { kind: "video"; src: string }
  | { kind: "image"; src: string; alt: string };

export type MediaItem = Media & { id: string };
