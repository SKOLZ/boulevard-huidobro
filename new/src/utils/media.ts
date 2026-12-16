import { getShareImageUrl } from "#/integrations/storyblok/image";
import type { Media, MediaBlock } from "#/services/media/types";

function parseYoutubeId(url: string): string {
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/,
  );
  return match?.[1] ?? "";
}

export function resolveMedia(
  block: MediaBlock | undefined,
  fallbackAlt: string,
): Media | null {
  switch (block?.component) {
    case "media_image":
      return block.image.filename
        ? {
            kind: "image",
            src: block.image.filename,
            alt: block.image.alt || fallbackAlt,
          }
        : null;
    case "media_video":
      return block.video.filename
        ? { kind: "video", src: block.video.filename }
        : null;
    case "media_youtube": {
      const youtubeId = parseYoutubeId(block.url);
      return youtubeId ? { kind: "youtube", youtubeId } : null;
    }
    default:
      return null;
  }
}

export function getNewsShareImage(
  media: Media | null | undefined,
): string | undefined {
  if (media?.kind === "image") return getShareImageUrl(media.src);
  if (media?.kind === "youtube") {
    return `https://i.ytimg.com/vi/${media.youtubeId}/hqdefault.jpg`;
  }
  return undefined;
}
