import { Link } from "@tanstack/react-router";
import type { NewsStory } from "../../../../../storyblok/news/types";
import { resolveNewsMedia } from "../../../../../utils/media";
import { NewsMediaPreview } from "../NewsMediaPreview";
import styles from "./NewsCard.module.css";

type NewsCardProps = {
  item: NewsStory;
  excerpt: string;
};
export const NewsCard = ({ item, excerpt }: NewsCardProps) => {
  const media = resolveNewsMedia(
    item.media,
    item.youtube_url,
    item.title ?? "",
  );

  return (
    <article className={styles.card}>
      {media && (
        <div className={styles.media}>
          <NewsMediaPreview media={media} title={item.title ?? "Video"} lazy />
        </div>
      )}
      <div className={styles.body}>
        <h2>
          <Link to="/novedades/$slug" params={{ slug: item.slug }}>
            {item.title}
          </Link>
        </h2>
        {item.publishedAt && (
          <time dateTime={item.publishedAt}>
            {new Date(item.publishedAt).toLocaleDateString("es-AR", {
              dateStyle: "long",
            })}
          </time>
        )}
        {excerpt && <p>{excerpt}</p>}
      </div>
    </article>
  );
};
