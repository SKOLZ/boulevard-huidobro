import PlayIcon from "#/assets/icons/play.svg?react";
import { StoryblokImage } from "#/components/StoryblokImage";
import type { MediaItem } from "#/services/media/types";
import { MediaHero } from "../../media-hero";
import styles from "./styles.module.css";

export const TILE_IMAGE = {
  widths: [300, 600],
  aspectRatio: { width: 1, height: 1 },
};

type MediaTileProps = {
  item: MediaItem;
  index: number;
  isOpen: boolean;
  onOpen: () => void;
};

function Thumbnail({ item }: { item: MediaItem }) {
  switch (item.kind) {
    case "image":
      return (
        <StoryblokImage
          src={item.src}
          alt=""
          sizes="300px"
          {...TILE_IMAGE}
          loading="eager"
          fetchPriority="high"
          className={styles.cover}
        />
      );
    case "video":
      return (
        // `#t=0.001` makes browsers paint the first frame as the poster.
        <video
          src={`${item.src}#t=0.001`}
          preload="metadata"
          muted
          playsInline
          className={styles.cover}
        />
      );
    case "youtube":
      return (
        <img
          src={`https://i.ytimg.com/vi/${item.youtubeId}/hqdefault.jpg`}
          alt=""
          width={480}
          height={360}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className={`${styles.cover} ${styles.youtube}`}
        />
      );
  }
}

export function MediaTile({ item, index, isOpen, onOpen }: MediaTileProps) {
  const number = index + 1;
  const label =
    item.kind === "image"
      ? `Ver imagen ${number}: ${item.alt}`
      : `Reproducir video ${number}`;

  return (
    <button
      type="button"
      className={styles.tile}
      onClick={onOpen}
      aria-label={label}
      aria-haspopup="dialog"
      data-media-index={index}
    >
      {/* While open, the lightbox holds this name instead. */}
      {item.kind === "youtube" || isOpen ? (
        <Thumbnail item={item} />
      ) : (
        <MediaHero id={item.id}>
          <Thumbnail item={item} />
        </MediaHero>
      )}
      {item.kind !== "image" && (
        <PlayIcon className={styles.playIcon} aria-hidden="true" />
      )}
    </button>
  );
}
