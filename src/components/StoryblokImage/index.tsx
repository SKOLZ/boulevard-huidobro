import type { ReactEventHandler } from "react";
import {
  getAssetDimensions,
  getImageUrl,
} from "#/integrations/storyblok/image";

type StoryblokImageProps = {
  src: string;
  alt: string;
  widths: number[];
  sizes: string;
  aspectRatio?: { width: number; height: number };
  loading?: "lazy" | "eager";
  fetchPriority?: "high" | "low" | "auto";
  className?: string;
  onLoad?: ReactEventHandler<HTMLImageElement>;
};

export function StoryblokImage({
  src,
  alt,
  widths,
  sizes,
  aspectRatio,
  loading = "lazy",
  fetchPriority,
  className,
  onLoad,
}: StoryblokImageProps) {
  const original = getAssetDimensions(src);
  const fitting = original ? widths.filter((w) => w <= original.width) : widths;
  const candidates = fitting.length > 0 ? fitting : [Math.min(...widths)];
  const largest = Math.max(...candidates);

  const heightFor = (width: number) =>
    aspectRatio
      ? Math.round((width * aspectRatio.height) / aspectRatio.width)
      : 0;

  const intrinsic = aspectRatio
    ? { width: largest, height: heightFor(largest) }
    : original;

  return (
    <img
      className={className}
      src={getImageUrl(src, largest, heightFor(largest))}
      srcSet={candidates
        .map(
          (width) => `${getImageUrl(src, width, heightFor(width))} ${width}w`,
        )
        .join(", ")}
      sizes={sizes}
      alt={alt}
      width={intrinsic?.width}
      height={intrinsic?.height}
      loading={loading}
      fetchPriority={fetchPriority}
      decoding="async"
      onLoad={onLoad}
    />
  );
}
