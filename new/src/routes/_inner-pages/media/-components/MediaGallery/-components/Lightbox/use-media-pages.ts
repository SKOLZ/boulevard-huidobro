import { useCallback, useEffect, useRef, useState } from "react";
import { fetchMedia } from "#/services/media";
import { MEDIA_PER_PAGE } from "#/services/media/constants";
import { getPageOfIndex, getPagesToLoad } from "#/services/media/pages";
import type { MediaItem } from "#/services/media/types";

type PageState = MediaItem[] | "loading" | "failed";

type UseMediaPagesOptions = {
  index: number;
  page: number;
  items: MediaItem[];
  totalItems: number;
};

// The grid only has its own page's items. This fetches the neighbouring pages
// as the lightbox gets close to them, so the arrows can move across pages.
export function useMediaPages({
  index,
  page,
  items,
  totalItems,
}: UseMediaPagesOptions) {
  const [pages, setPages] = useState<Partial<Record<number, PageState>>>({
    [page]: items,
  });
  const requestedPages = useRef(new Set([page]));

  const loadPage = useCallback(async (target: number) => {
    if (requestedPages.current.has(target)) return;
    requestedPages.current.add(target);

    const setPage = (state: PageState) =>
      setPages((current) => ({ ...current, [target]: state }));

    setPage("loading");
    try {
      const result = await fetchMedia({ data: { page: target } });
      setPage(result.items);
    } catch {
      requestedPages.current.delete(target);
      setPage("failed");
    }
  }, []);

  useEffect(() => {
    for (const target of getPagesToLoad(index, totalItems)) {
      void loadPage(target);
    }
  }, [index, totalItems, loadPage]);

  const getItem = (itemIndex: number): MediaItem | undefined => {
    const state = pages[getPageOfIndex(itemIndex)];
    return Array.isArray(state) ? state[itemIndex % MEDIA_PER_PAGE] : undefined;
  };

  const currentPage = getPageOfIndex(index);

  return {
    getItem,
    hasFailed: pages[currentPage] === "failed",
    retry: () => void loadPage(currentPage),
  };
}
