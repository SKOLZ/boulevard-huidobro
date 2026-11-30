import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { fetchNewsStory } from "../../../services/news";
import { pageHead } from "../../../site";
import { getNewsShareImage, resolveNewsMedia } from "../../../utils/media";
import { NewsMediaPreview } from "./-components/NewsMediaPreview";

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
      image: getNewsShareImage(
        resolveNewsMedia(loaderData?.media, loaderData?.youtube_url, ""),
      ),
      type: "article",
    }),
  component: NewsDetail,
});

function NewsDetail() {
  const story = Route.useLoaderData();
  const media = resolveNewsMedia(
    story.media,
    story.youtube_url,
    story.title ?? "",
  );

  return (
    <section>
      <Link to="/novedades">← Volver a novedades</Link>
      <article>
        <h1>{story.title}</h1>
        {media && (
          <NewsMediaPreview
            media={media}
            title={story.title ?? "Video"}
            variant="detail"
          />
        )}
        {story.html ? (
          <div
            // biome-ignore lint/security/noDangerouslySetInnerHtml: Storyblok's renderer builds this HTML at build time from content written by trusted editors.
            dangerouslySetInnerHTML={{ __html: story.html }}
          />
        ) : null}
      </article>
    </section>
  );
}
