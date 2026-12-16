import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { RichText } from "#/components/RichText";
import { fetchNewsStory } from "#/services/news";
import { pageHead } from "#/site";
import { getNewsShareImage } from "#/utils/media";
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
      image: getNewsShareImage(loaderData?.media),
      type: "article",
    }),
  component: NewsDetail,
});

function NewsDetail() {
  const story = Route.useLoaderData();
  const { media } = story;

  return (
    <section>
      <Link to="/novedades">← Volver a novedades</Link>
      <article>
        <h1>{story.title}</h1>
        {media && (
          <NewsMediaPreview
            media={media}
            title={story.title}
            variant="detail"
          />
        )}
        {story.content && (
          <div>
            <RichText document={story.content} />
          </div>
        )}
      </article>
    </section>
  );
}
