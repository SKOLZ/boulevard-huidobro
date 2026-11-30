import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { getPageItems } from "./page-items";
import styles from "./styles.module.css";

type PaginationProps = {
  page: number;
  totalPages: number;
};

type PageLinkProps = {
  page: number;
  children: ReactNode;
  className: string;
  label: string;
};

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
      params={{ page }}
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
