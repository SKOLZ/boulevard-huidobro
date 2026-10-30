import { createFileRoute } from "@tanstack/react-router";
import { cacheHeaders } from "../../../integrations/storyblok/tags";
import { fetchNewsStories, newsCacheTags } from "../../../storyblok/news";
import { richTextExcerpt } from "../../../utils/rich-text";
import { NewsCard } from "./(components)/NewsCard";

export const Route = createFileRoute("/_inner-pages/novedades/")({
  loader: () => fetchNewsStories(),
  headers: ({ loaderData }) => cacheHeaders(newsCacheTags(loaderData ?? [])),
  head: () => ({
    meta: [
      { title: "Novedades | Boulevard Huidobro" },
      {
        name: "description",
        content: `Últimas novedades y noticias de Boulevard Huidobro.`,
      },
    ],
  }),
  component: NewsIndex,
});

function NewsIndex() {
  const news = Route.useLoaderData();

  return (
    <section>
      <h1>Novedades</h1>
      {news.length > 0 ? (
        <ul>
          {news.map((item) => (
            <li key={item.id}>
              <NewsCard item={item} excerpt={richTextExcerpt(item.content)} />
            </li>
          ))}
        </ul>
      ) : (
        <p>No hay novedades publicadas.</p>
      )}
    </section>
  );
}
