import { Link } from "@tanstack/react-router";
import type { NewsSummary } from "#/services/news/types";
import { NewsMediaPreview } from "../../../NewsMediaPreview";
import styles from "./styles.module.css";

type NewsCardProps = {
  item: NewsSummary;
};

const dateFormat = new Intl.DateTimeFormat("es-AR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});

// The design uses dots as separators ("23.09.2026").
function formatPublishedAt(value: string): string {
  return dateFormat.format(new Date(value)).replaceAll("/", ".");
}

export function NewsCard({ item }: NewsCardProps) {
  const { media } = item;
  const isPlayable = media?.kind === "video" || media?.kind === "youtube";
  // Image presets are sized for the 320px column, so only video gets the wide layout.
  const isVideoOnly = isPlayable && !item.excerpt;
  const mediaClassName = [
    styles.media,
    isPlayable && styles.mediaPlayable,
    isVideoOnly && styles.mediaWide,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <article className={`surface ${styles.card}`}>
      <div className={styles.header}>
        <h2 className={styles.title}>
          <Link
            className={styles.titleLink}
            to="/novedades/$slug"
            params={{ slug: item.slug }}
          >
            {item.title}
          </Link>
        </h2>
        {item.publishedAt && (
          <time dateTime={item.publishedAt} className={styles.date}>
            {formatPublishedAt(item.publishedAt)}
          </time>
        )}
      </div>
      <div
        className={
          isVideoOnly ? `${styles.body} ${styles.bodyMediaOnly}` : styles.body
        }
      >
        {item.excerpt && <p className={styles.excerpt}>{item.excerpt}</p>}
        {media && (
          <div className={mediaClassName}>
            <NewsMediaPreview media={media} title={item.title} variant="card" />
          </div>
        )}
      </div>
    </article>
  );
}
