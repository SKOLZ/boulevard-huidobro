export type PaginationItem =
  | { type: "page"; page: number }
  | { type: "ellipsis"; key: string };

export function getPageItems(
  currentPage: number,
  totalPages: number,
): PaginationItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => ({
      type: "page" as const,
      page: index + 1,
    }));
  }

  const pages = new Set([
    1,
    totalPages,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);

  if (currentPage <= 3) {
    pages.add(2);
    pages.add(3);
    pages.add(4);
  }

  if (currentPage >= totalPages - 2) {
    pages.add(totalPages - 3);
    pages.add(totalPages - 2);
    pages.add(totalPages - 1);
  }

  const sortedPages = [...pages]
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  return sortedPages.flatMap((page, index) => {
    const previousPage = sortedPages[index - 1];
    const pageItem: PaginationItem = { type: "page", page };

    if (previousPage !== undefined && page - previousPage > 1) {
      return [
        { type: "ellipsis", key: `ellipsis-after-${previousPage}` },
        pageItem,
      ];
    }

    return [pageItem];
  });
}
