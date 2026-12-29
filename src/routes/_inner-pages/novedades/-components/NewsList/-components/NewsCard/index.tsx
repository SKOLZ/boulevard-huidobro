import { Link } from "@tanstack/react-router";
import cn from "classnames";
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

  return (
    <article
      className={cn("surface", styles.card, {
        [styles.cardLinked]: !isVideoOnly,
      })}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>
          {isVideoOnly ? (
            item.title
          ) : (
            <Link
              className={styles.titleLink}
              to="/novedades/$slug"
              params={{ slug: item.slug }}
            >
              {item.title}
            </Link>
          )}
        </h2>
        {item.publishedAt && (
          <time dateTime={item.publishedAt} className={styles.date}>
            {formatPublishedAt(item.publishedAt)}
          </time>
        )}
      </div>
      <div className={cn(styles.body, { [styles.bodyMediaOnly]: isVideoOnly })}>
        {item.excerpt && <p className={styles.excerpt}>{item.excerpt}</p>}
        {media && (
          <div
            className={cn(styles.media, {
              [styles.mediaPlayable]: isPlayable,
              [styles.mediaWide]: isVideoOnly,
            })}
          >
            <NewsMediaPreview media={media} title={item.title} variant="card" />
          </div>
        )}
      </div>
    </article>
  );
}
