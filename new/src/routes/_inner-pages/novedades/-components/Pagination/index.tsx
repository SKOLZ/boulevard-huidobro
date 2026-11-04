import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import styles from "./styles.module.css";

type PaginationProps = {
  page: number;
  totalPages: number;
};

type PaginationItem =
  | { type: "page"; page: number }
  | { type: "ellipsis"; key: string };

type PageLinkProps = {
  page: number;
  children: ReactNode;
  className: string;
  label: string;
};

function getPageItems(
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

function PageLink({ page, children, className, label }: PageLinkProps) {
  if (page === 1) {
    return (
      <Link
        to="/novedades"
        className={className}
        aria-label={label}
        activeOptions={{ exact: true }}
      >
        {children}
      </Link>
    );
  }

  return (
    <Link
      to="/novedades/pagina/$page"
      params={{ page: String(page) }}
      className={className}
      aria-label={label}
      activeOptions={{ exact: true }}
    >
      {children}
    </Link>
  );
}

export function Pagination({ page, totalPages }: PaginationProps) {
  if (totalPages <= 1) return null;

  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const items = getPageItems(currentPage, totalPages);

  return (
    <nav className={styles.pagination} aria-label="Paginación de novedades">
      {currentPage > 1 ? (
        <PageLink
          page={currentPage - 1}
          className={`${styles.item} ${styles.arrow}`}
          label="Página anterior"
        >
          <span aria-hidden="true">‹</span>
        </PageLink>
      ) : (
        <span
          className={`${styles.item} ${styles.arrow} ${styles.disabled}`}
          aria-hidden="true"
        >
          ‹
        </span>
      )}

      {items.map((item) =>
        item.type === "ellipsis" ? (
          <span key={item.key} className={styles.ellipsis} aria-hidden="true">
            …
          </span>
        ) : item.page === currentPage ? (
          <span
            key={item.page}
            className={`${styles.item} ${styles.active}`}
            aria-current="page"
          >
            {item.page}
          </span>
        ) : (
          <PageLink
            key={item.page}
            page={item.page}
            className={styles.item}
            label={`Página ${item.page}`}
          >
            {item.page}
          </PageLink>
        ),
      )}

      {currentPage < totalPages ? (
        <PageLink
          page={currentPage + 1}
          className={`${styles.item} ${styles.arrow}`}
          label="Página siguiente"
        >
          <span aria-hidden="true">›</span>
        </PageLink>
      ) : (
        <span
          className={`${styles.item} ${styles.arrow} ${styles.disabled}`}
          aria-hidden="true"
        >
          ›
        </span>
      )}
    </nav>
  );
}
