import { createFileRoute, notFound } from "@tanstack/react-router";
import { fetchNewsStories } from "../../../../services/news";
import { NewsList } from "../-components/NewsList";
import { Pagination } from "../-components/Pagination";

export const Route = createFileRoute("/_inner-pages/novedades/pagina/$page")({
  loader: async ({ params }) => {
    const page = Number(params.page);
    if (!Number.isInteger(page) || page < 2) throw notFound();

    const result = await fetchNewsStories({ data: { page } });
    if (page > result.totalPages) throw notFound();
    return result;
  },
  head: ({ params }) => ({
    meta: [
      { title: `Novedades - Página ${params.page} | Boulevard Huidobro` },
      {
        name: "description",
        content: "Últimas novedades y noticias de Boulevard Huidobro.",
      },
    ],
  }),
  component: NewsPage,
});

function NewsPage() {
  const { news, totalPages } = Route.useLoaderData();
  const { page } = Route.useParams();
  const currentPage = Number(page);

  return (
    <>
      <h1 className="sr-only">Novedades</h1>
      <NewsList news={news} />
      <Pagination page={currentPage} totalPages={totalPages} />
    </>
  );
}
