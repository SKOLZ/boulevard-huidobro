import LiteYouTubeEmbed from "react-lite-youtube-embed";
import "react-lite-youtube-embed/dist/LiteYouTubeEmbed.css";
import type { ResolvedNewsMedia } from "../../../../../utils/media";

type NewsMediaPreviewProps = {
  media: ResolvedNewsMedia;
  title: string;
  lazy?: boolean;
};

export function NewsMediaPreview({
  media,
  title,
  lazy = false,
}: NewsMediaPreviewProps) {
  if (media.kind === "youtube") {
    return (
      <LiteYouTubeEmbed id={media.youtubeId} title={title} lazyLoad={lazy} />
    );
  }

  if (media.kind === "video") {
    return (
      // The `news` schema has no captions field yet; add one and a
      // `<track kind="captions">` once it exists.
      // biome-ignore lint/a11y/useMediaCaption: see note above
      <video src={media.src} controls preload="metadata" />
    );
  }

  return (
    <img src={media.src} alt={media.alt} loading={lazy ? "lazy" : "eager"} />
  );
}
