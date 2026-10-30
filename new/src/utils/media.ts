import type { NewsMedia } from "../storyblok/news/types";

export type ResolvedNewsMedia =
  | { kind: "youtube"; youtubeId: string }
  | { kind: "video"; src: string }
  | { kind: "image"; src: string; alt: string };

function parseYoutubeId(url: string): string {
  if (!url) return "";
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/,
  );
  return match?.[1] ?? "";
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url);
}

// A card shows one preview: the YouTube video wins over the media field, and
// inside the media field a video wins over an image.
export function resolveNewsMedia(
  media: string | NewsMedia | null | undefined,
  youtubeUrl: string | null | undefined,
  fallbackAlt: string,
): ResolvedNewsMedia | null {
  const youtubeId = parseYoutubeId(youtubeUrl ?? "");
  if (youtubeId) return { kind: "youtube", youtubeId };

  const src = typeof media === "string" ? media : (media?.filename ?? "");
  if (!src) return null;

  if (isVideoUrl(src)) return { kind: "video", src };

  const alt = typeof media === "object" && media?.alt ? media.alt : fallbackAlt;
  return { kind: "image", src, alt };
}
