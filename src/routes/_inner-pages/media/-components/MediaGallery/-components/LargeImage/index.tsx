import type { ComponentProps } from "react";
import { StoryblokImage } from "#/components/StoryblokImage";

type LargeImageProps = Pick<
  ComponentProps<typeof StoryblokImage>,
  "src" | "alt" | "className" | "fetchPriority" | "onLoad"
>;

// Shared by the lightbox and the preloader: the cached file is only reused
// when both pick it from the same widths and sizes.
export function LargeImage(props: LargeImageProps) {
  return (
    <StoryblokImage
      {...props}
      widths={[800, 1200, 1600, 2000]}
      sizes="100vw"
      loading="eager"
    />
  );
}
