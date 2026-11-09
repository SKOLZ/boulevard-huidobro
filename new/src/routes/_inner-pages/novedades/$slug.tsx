import { renderRichText } from "@storyblok/richtext";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { fetchNewsStory } from "../../../services/news";
import { resolveNewsMedia } from "../../../utils/media";
import { richTextExcerpt } from "../../../utils/rich-text";
import { NewsMediaPreview } from "./-components/NewsMediaPreview";

export const Route = createFileRoute("/_inner-pages/novedades/$slug")({
  loader: async ({ params }) => {
    const story = await fetchNewsStory({ data: { slug: params.slug } });
    if (!story) throw notFound();
    return story;
  },
  head: ({ loaderData }) => {
    const excerpt = richTextExcerpt(loaderData?.content).replace(/\s+/g, " ");
    return {
      meta: [
        { title: `${loaderData?.title ?? "Novedad"} | Boulevard Huidobro` },
        { name: "description", content: excerpt },
        { property: "og:title", content: loaderData?.title ?? "" },
        { property: "og:description", content: excerpt },
      ],
    };
  },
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
          <NewsMediaPreview media={media} title={story.title ?? "Video"} />
        )}
        {story.content ? (
          <div
            // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML is rendered by Storyblok's own renderer over CMS content behind a server-only token.
            dangerouslySetInnerHTML={{ __html: renderRichText(story.content) }}
          />
        ) : null}
      </article>
    </section>
  );
}
