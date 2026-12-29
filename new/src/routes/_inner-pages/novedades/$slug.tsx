import {
  createFileRoute,
  Link,
  notFound,
  useCanGoBack,
  useRouter,
} from "@tanstack/react-router";
import cn from "classnames";
import type { MouseEvent } from "react";
import { RichText } from "#/components/RichText";
import { fetchNewsStory } from "#/services/news";
import { pageHead } from "#/site";
import { getNewsShareImage } from "#/utils/media";
import { NewsMediaPreview } from "./-components/NewsMediaPreview";
import styles from "./detail.module.css";

export const Route = createFileRoute("/_inner-pages/novedades/$slug")({
  loader: async ({ params }) => {
    const story = await fetchNewsStory({ data: { slug: params.slug } });
    if (!story) throw notFound();
    return story;
  },
  head: ({ params, loaderData }) =>
    pageHead({
      path: `/novedades/${params.slug}`,
      title: loaderData?.title ?? "Novedad",
      description: loaderData?.description,
      image: getNewsShareImage(loaderData?.media),
      type: "article",
    }),
  component: NewsDetail,
});

function BackLink() {
  const router = useRouter();
  const canGoBack = useCanGoBack();

  // Going back in history returns to the list page and scroll position the
  // user came from; the href stays as the fallback for direct visits.
  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    const opensElsewhere =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (!canGoBack || opensElsewhere) return;
    event.preventDefault();
    router.history.back();
  };

  return (
    <Link to="/novedades" className={styles.backLink} onClick={handleClick}>
      ← Volver a novedades
    </Link>
  );
}

function NewsDetail() {
  const story = Route.useLoaderData();
  const { media } = story;

  return (
    <section>
      <article className={cn("surface", styles.article)}>
        <BackLink />
        <header className={cn(styles.hero, { [styles.heroWithMedia]: media })}>
          <h1 className={cn(styles.title, styles.reveal)}>{story.title}</h1>
          {media && (
            <div className={cn(styles.media, styles.reveal)}>
              <NewsMediaPreview
                media={media}
                title={story.title}
                variant="detail"
              />
            </div>
          )}
        </header>
        {story.content && (
          <div className={styles.content}>
            <RichText document={story.content} />
          </div>
        )}
      </article>
    </section>
  );
}
