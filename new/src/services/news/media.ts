import { renderRichText } from "@storyblok/richtext";
import type { Media } from "#/services/media/types";
import { resolveMedia } from "#/utils/media";
import { htmlToText } from "#/utils/rich-text";
import { findYoutubeThumbnail } from "#/utils/youtube";
import type { News } from "#storyblok/components";

export async function resolveNewsMedia(news: News): Promise<Media | null> {
  const media = resolveMedia(news.media?.[0], news.title);
  // Only posts without text show their video at full width.
  const hasText = htmlToText(renderRichText(news.content), 1) !== "";
  if (media?.kind !== "youtube" || hasText) return media;
  return { ...media, thumbnail: await findYoutubeThumbnail(media.youtubeId) };
}
