import type { MediaItem } from "#/services/media/types";
import { LargeImage } from "../LargeImage";

type LargeImagePreloaderProps = {
  items: MediaItem[];
};

// Fetches the files the lightbox will show, so it opens with a sharp image.
export function LargeImagePreloader({ items }: LargeImagePreloaderProps) {
  return (
    <div hidden>
      {items.map(
        (item) =>
          item.kind === "image" && (
            <LargeImage
              key={item.id}
              src={item.src}
              alt=""
              fetchPriority="low"
            />
          ),
      )}
    </div>
  );
}
