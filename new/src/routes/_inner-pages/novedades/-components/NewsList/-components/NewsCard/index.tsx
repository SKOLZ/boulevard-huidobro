import { Link } from "@tanstack/react-router";
import type { NewsStory } from "../../../../../../../services/news/types";
import { resolveNewsMedia } from "../../../../../../../utils/media";
import { NewsMediaPreview } from "../../../NewsMediaPreview";
import styles from "./styles.module.css";

type NewsCardProps = {
  item: NewsStory;
  excerpt: string;
};

function formatPublishedAt(value: string): string {
  const date = new Date(value);
  const day = String(date.getUTCDate()).padStart(2, "0");
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const year = date.getUTCFullYear();

  return `${day}.${month}.${year}`;
}

export const NewsCard = ({ item, excerpt }: NewsCardProps) => {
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
        {excerpt && <p className={styles.excerpt}>{excerpt}</p>}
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
              lazy
            />
          </div>
        )}
      </div>
    </article>
  );
};
