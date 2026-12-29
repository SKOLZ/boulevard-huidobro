import { useNavigate } from "@tanstack/react-router";
import {
  addTransitionType,
  startTransition,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { MEDIA_PER_PAGE } from "#/services/media/constants";
import { getPageOfIndex } from "#/services/media/pages";
import type { MediaItem } from "#/services/media/types";
import { LargeImagePreloader } from "./-components/LargeImagePreloader";
import { Lightbox } from "./-components/Lightbox";
import { MediaTile } from "./-components/MediaTile";
import styles from "./styles.module.css";

type MediaGalleryProps = {
  page: number;
  items: MediaItem[];
  totalItems: number;
};

export function MediaGallery({ page, items, totalItems }: MediaGalleryProps) {
  const navigate = useNavigate();
  const gridRef = useRef<HTMLUListElement>(null);
  const focusIndexRef = useRef<number | null>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [initialIndex, setInitialIndex] = useState(0);
  const firstIndex = (page - 1) * MEDIA_PER_PAGE;

  // The dialog is unmounted rather than closed, so focus goes back by hand.
  useLayoutEffect(() => {
    if (openIndex !== null || focusIndexRef.current === null) return;
    gridRef.current
      ?.querySelector<HTMLButtonElement>(
        `[data-media-index="${focusIndexRef.current}"]`,
      )
      ?.focus({ preventScroll: true });
    focusIndexRef.current = null;
  }, [openIndex]);

  const handleOpen = (index: number) => {
    startTransition(() => {
      addTransitionType("lightbox");
      setInitialIndex(index);
      setOpenIndex(index);
    });
  };

  // Closing is instant on purpose: morphing back into the square tile always
  // reads as a late crop.
  const handleRequestClose = (lastIndex: number) => {
    const lastPage = getPageOfIndex(lastIndex);
    setOpenIndex(null);

    if (lastPage === page) {
      focusIndexRef.current = lastIndex;
      return;
    }

    void (lastPage === 1
      ? navigate({ to: "/media" })
      : navigate({ to: "/media/pagina/$page", params: { page: lastPage } }));
  };

  if (items.length === 0) {
    return <p>No hay imágenes ni videos publicados.</p>;
  }

  return (
    <>
      <ul ref={gridRef} className={styles.grid}>
        {items.map((item, position) => {
          const index = firstIndex + position;
          return (
            <li key={item.id}>
              <MediaTile
                item={item}
                index={index}
                isOpen={index === openIndex}
                onOpen={() => handleOpen(index)}
              />
            </li>
          );
        })}
      </ul>
      <LargeImagePreloader items={items} />
      {openIndex !== null && (
        <Lightbox
          index={openIndex}
          initialIndex={initialIndex}
          page={page}
          items={items}
          totalItems={totalItems}
          onIndexChange={setOpenIndex}
          onRequestClose={handleRequestClose}
        />
      )}
    </>
  );
}
