import { createFileRoute } from "@tanstack/react-router";
import { fetchNewsStories } from "#/services/news";
import { pageHead } from "#/site";
import { Pagination } from "../-components/Pagination";
import { NewsList } from "./-components/NewsList";

export const Route = createFileRoute("/_inner-pages/novedades/")({
  loader: () => fetchNewsStories({ data: { page: 1 } }),
  head: () =>
    pageHead({
      path: "/novedades",
      title: "Novedades",
      description: "Últimas novedades y noticias de Boulevard Huidobro.",
    }),
  component: NewsIndex,
});

function NewsIndex() {
  const { news, totalPages } = Route.useLoaderData();

  return (
    <>
      <h1 className="sr-only">Novedades</h1>
      <NewsList news={news} />
      <Pagination section="novedades" page={1} totalPages={totalPages} />
    </>
  );
}
