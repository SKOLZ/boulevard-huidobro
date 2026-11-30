import { Link } from "@tanstack/react-router";
import type { NewsSummary } from "#/services/news/types";
import { resolveNewsMedia } from "#/utils/media";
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
  const media = resolveNewsMedia(
    item.media,
    item.youtube_url,
    item.title ?? "",
  );
  const isPlayable = media?.kind === "video" || media?.kind === "youtube";

  return (
    <article className={styles.card}>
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
      <div className={styles.body}>
        {item.excerpt && <p className={styles.excerpt}>{item.excerpt}</p>}
        {media && (
          <div
            className={
              isPlayable
                ? `${styles.media} ${styles.mediaPlayable}`
                : styles.media
            }
          >
            <NewsMediaPreview
              media={media}
              title={item.title ?? "Video"}
              variant="card"
            />
          </div>
        )}
      </div>
    </article>
  );
}
