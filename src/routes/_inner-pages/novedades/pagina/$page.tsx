import { createFileRoute, notFound } from "@tanstack/react-router";
import { fetchNewsStories } from "#/services/news";
import { pageHead } from "#/site";
import { Pagination } from "../../-components/Pagination";
import { NewsList } from "../-components/NewsList";

export const Route = createFileRoute("/_inner-pages/novedades/pagina/$page")({
  params: {
    parse: ({ page }) => ({ page: Number(page) }),
    stringify: ({ page }) => ({ page: String(page) }),
  },
  loader: async ({ params: { page } }) => {
    if (!Number.isInteger(page) || page < 2) throw notFound();

    const result = await fetchNewsStories({ data: { page } });
    if (page > result.totalPages) throw notFound();
    return result;
  },
  head: ({ params }) =>
    pageHead({
      path: `/novedades/pagina/${params.page}`,
      title: `Novedades - Página ${params.page}`,
      description: `Últimas novedades y noticias de Boulevard Huidobro. Página ${params.page}.`,
    }),
  component: NewsPage,
});

function NewsPage() {
  const { news, totalPages } = Route.useLoaderData();
  const { page } = Route.useParams();

  return (
    <>
      <h1 className="sr-only">Novedades</h1>
      <NewsList news={news} />
      <Pagination section="novedades" page={page} totalPages={totalPages} />
    </>
  );
}
