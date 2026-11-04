import { createFileRoute } from "@tanstack/react-router";
import { fetchNewsStories } from "../../../services/news";
import { NewsList } from "./-components/NewsList";
import { Pagination } from "./-components/Pagination";

export const Route = createFileRoute("/_inner-pages/novedades/")({
  loader: () => fetchNewsStories({ data: { page: 1 } }),
  head: () => ({
    meta: [
      { title: "Novedades | Boulevard Huidobro" },
      {
        name: "description",
        content: "Últimas novedades y noticias de Boulevard Huidobro.",
      },
    ],
  }),
  component: NewsIndex,
});

function NewsIndex() {
  const { news, totalPages } = Route.useLoaderData();

  return (
    <>
      <h1 className="sr-only">Novedades</h1>
      <NewsList news={news} />
      <Pagination page={1} totalPages={totalPages} />
    </>
  );
}
