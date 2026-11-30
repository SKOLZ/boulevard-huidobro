import { useRef, useState } from "react";
import LiteYouTubeEmbed from "react-lite-youtube-embed";
import "react-lite-youtube-embed/dist/LiteYouTubeEmbed.css";
import { StoryblokImage } from "../../../../../components/StoryblokImage";
import { DETAIL_IMAGE } from "../../../../../services/news/constants";
import type { ResolvedNewsMedia } from "../../../../../utils/media";
import styles from "./styles.module.css";

const IMAGE_PRESETS = {
  card: {
    widths: [320, 640],
    sizes: "320px",
    aspectRatio: { width: 16, height: 9 },
  },
  detail: DETAIL_IMAGE,
};

type NewsMediaPreviewProps = {
  media: ResolvedNewsMedia;
  title: string;
  variant: keyof typeof IMAGE_PRESETS;
};

type VideoPreviewProps = {
  src: string;
  title: string;
};

function VideoPreview({ src, title }: VideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  // The `news` schema has no poster field, so the first frame doubles as the
  // preview. `#t=0.001` makes browsers paint it instead of a black frame.
  const posterSrc = src.includes("#") ? src : `${src}#t=0.001`;

  const handlePlay = () => {
    setIsPlaying(true);
    void videoRef.current?.play().catch(() => {});
  };

  return (
    <div className={styles.shell}>
      {/* The `news` schema has no captions field yet; add one and a
          `<track kind="captions">` once it exists. */}
      {/* biome-ignore lint/a11y/useMediaCaption: see note above */}
      <video
        ref={videoRef}
        src={posterSrc}
        preload="metadata"
        playsInline
        controls={isPlaying}
        aria-label={title}
        className={styles.video}
      />
      {!isPlaying && (
        <button
          type="button"
          className={styles.playButton}
          onClick={handlePlay}
          aria-label={`Play ${title}`}
        />
      )}
    </div>
  );
}

export function NewsMediaPreview({
  media,
  title,
  variant,
}: NewsMediaPreviewProps) {
  const lazy = variant === "card";

  if (media.kind === "youtube") {
    return (
      <div className={styles.shell}>
        <LiteYouTubeEmbed
          id={media.youtubeId}
          title={title}
          lazyLoad={lazy}
          playerClass={styles.playButton}
          hideButtonOnActivate
        />
      </div>
    );
  }

  if (media.kind === "video") {
    return <VideoPreview src={media.src} title={title} />;
  }

  return (
    <StoryblokImage
      src={media.src}
      alt={media.alt}
      loading={lazy ? "lazy" : "eager"}
      {...IMAGE_PRESETS[variant]}
    />
  );
}
