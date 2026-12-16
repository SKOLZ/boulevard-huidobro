import {
  type CSSProperties,
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import {
  getAssetDimensions,
  getImageUrl,
} from "#/integrations/storyblok/image";
import type { MediaItem } from "#/services/media/types";
import { SITE_NAME } from "#/site";
import { MediaHero } from "../../media-hero";
import { LargeImage } from "../LargeImage";
import { TILE_IMAGE } from "../MediaTile";
import styles from "./styles.module.css";
import { useMediaPages } from "./use-media-pages";

type LightboxProps = {
  index: number;
  initialIndex: number;
  page: number;
  items: MediaItem[];
  totalItems: number;
  onIndexChange: (index: number) => void;
  onRequestClose: (lastIndex: number) => void;
};

type SlideProps = {
  item: MediaItem;
  isCurrent: boolean;
  autoPlay: boolean;
};

type ImageItem = Extract<MediaItem, { kind: "image" }>;

type ImageSlideProps = {
  item: ImageItem;
  isCurrent: boolean;
};

type FrameStyle = CSSProperties & Record<`--${string}`, string>;

type IconProps = {
  path: string;
};

function Icon({ path }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" className={styles.icon} aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

// The tile's own cached URLs, so the placeholder needs no extra request.
function getPlaceholder(src: string) {
  const original = getAssetDimensions(src);
  const fitting = TILE_IMAGE.widths.filter(
    (width) => !original || width <= original.width,
  );
  const widths =
    fitting.length > 0 ? fitting : [Math.min(...TILE_IMAGE.widths)];
  const candidates = widths.map(
    (width, density) =>
      `url("${getImageUrl(src, width, width)}") ${density + 1}x`,
  );
  return `image-set(${candidates.join(", ")})`;
}

function getNaturalRatio(image: HTMLImageElement) {
  return image.naturalWidth / image.naturalHeight;
}

// The frame has the image's final size before the image loads, so the morph
// always lands on a real box, filled with the tile crop until then.
function ImageSlide({ item, isCurrent }: ImageSlideProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  // The loaded image's natural ratio; null until it has loaded.
  const [loadedRatio, setLoadedRatio] = useState<number | null>(null);
  const dimensions = getAssetDimensions(item.src);
  const ratio = dimensions
    ? dimensions.width / dimensions.height
    : (loadedRatio ?? 1);

  // A cached image can finish loading before React attaches onLoad.
  useLayoutEffect(() => {
    const image = frameRef.current?.querySelector("img");
    if (image?.complete && image.naturalWidth > 0) {
      setLoadedRatio(getNaturalRatio(image));
    }
  }, []);

  const frameStyle: FrameStyle = {
    "--ratio": String(ratio),
    "--placeholder": loadedRatio === null ? getPlaceholder(item.src) : "none",
  };

  const frame = (
    <div ref={frameRef} className={styles.frame} style={frameStyle}>
      <LargeImage
        src={item.src}
        alt={item.alt}
        className={styles.image}
        onLoad={(event) => setLoadedRatio(getNaturalRatio(event.currentTarget))}
      />
    </div>
  );

  return (
    <div className={styles.slide} hidden={!isCurrent}>
      {isCurrent ? <MediaHero id={item.id}>{frame}</MediaHero> : frame}
    </div>
  );
}

function Slide({ item, isCurrent, autoPlay }: SlideProps) {
  if (item.kind === "image") {
    return <ImageSlide item={item} isCurrent={isCurrent} />;
  }

  // Unmounting is what stops playback when moving to another item.
  if (!isCurrent) return null;

  return (
    <div className={styles.slide}>
      {item.kind === "video" ? (
        <MediaHero id={item.id}>
          {/* biome-ignore lint/a11y/useMediaCaption: Storyblok has no captions field */}
          <video
            src={item.src}
            controls
            playsInline
            autoPlay={autoPlay}
            aria-label={`Video de ${SITE_NAME}`}
            className={styles.video}
          />
        </MediaHero>
      ) : (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${item.youtubeId}?rel=0${autoPlay ? "&autoplay=1" : ""}`}
          title={`Video de ${SITE_NAME}`}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          className={styles.youtube}
        />
      )}
    </div>
  );
}

export function Lightbox({
  index,
  initialIndex,
  page,
  items,
  totalItems,
  onIndexChange,
  onRequestClose,
}: LightboxProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const hasRequestedClose = useRef(false);
  const { getItem, hasFailed, retry } = useMediaPages({
    index,
    page,
    items,
    totalItems,
  });

  const hasPrevious = index > 0;
  const hasNext = index < totalItems - 1;
  const currentItem = getItem(index);

  const showPrevious = () => {
    if (hasPrevious) onIndexChange(index - 1);
  };
  const showNext = () => {
    if (hasNext) onIndexChange(index + 1);
  };

  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    // A focused player uses the arrow keys to seek.
    if (event.target instanceof HTMLVideoElement) return;
    if (event.key === "ArrowLeft") showPrevious();
    if (event.key === "ArrowRight") showNext();
  });

  const requestClose = () => {
    if (hasRequestedClose.current) return;
    hasRequestedClose.current = true;
    onRequestClose(index);
  };

  // Layout effect, so the dialog is already open inside the view transition update.
  useLayoutEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    const listener = (event: KeyboardEvent) => handleKeyDown(event);
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);

  return (
    <ViewTransition default="none" enter="lightbox-overlay">
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label="Galería"
        onCancel={(event) => {
          // The gallery unmounts the dialog itself.
          event.preventDefault();
          requestClose();
        }}
        onClose={requestClose}
      >
        <button
          type="button"
          className={`${styles.control} ${styles.close}`}
          onClick={requestClose}
          aria-label="Cerrar"
        >
          <Icon path="M5 5l14 14M19 5L5 19" />
        </button>
        {/* aria-disabled instead of disabled, so the button keeps focus. */}
        <button
          type="button"
          className={`${styles.control} ${styles.previous}`}
          onClick={showPrevious}
          aria-disabled={!hasPrevious}
          aria-label="Anterior"
        >
          <Icon path="M15 4l-8 8 8 8" />
        </button>

        <div className={styles.stage}>
          {[index - 1, index, index + 1].map((slideIndex) => {
            const item = getItem(slideIndex);
            return (
              item && (
                <Slide
                  key={item.id}
                  item={item}
                  isCurrent={slideIndex === index}
                  autoPlay={slideIndex === initialIndex}
                />
              )
            );
          })}
          {!currentItem &&
            (hasFailed ? (
              <div className={styles.message} role="alert">
                <p>No se pudo cargar el contenido.</p>
                <button type="button" className={styles.retry} onClick={retry}>
                  Reintentar
                </button>
              </div>
            ) : (
              <p className={styles.message}>Cargando…</p>
            ))}
        </div>

        <button
          type="button"
          className={`${styles.control} ${styles.next}`}
          onClick={showNext}
          aria-disabled={!hasNext}
          aria-label="Siguiente"
        >
          <Icon path="M9 4l8 8-8 8" />
        </button>
        <p className="sr-only" aria-live="polite">
          {`${index + 1} de ${totalItems}`}
        </p>
      </dialog>
    </ViewTransition>
  );
}
