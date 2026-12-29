import { createFileRoute, notFound } from "@tanstack/react-router";
import { fetchMedia } from "#/services/media";
import { pageHead } from "#/site";
import { Pagination } from "../../-components/Pagination";
import { MediaGallery } from "../-components/MediaGallery";

export const Route = createFileRoute("/_inner-pages/media/pagina/$page")({
  params: {
    parse: ({ page }) => ({ page: Number(page) }),
    stringify: ({ page }) => ({ page: String(page) }),
  },
  loader: async ({ params: { page } }) => {
    if (!Number.isInteger(page) || page < 2) throw notFound();

    const result = await fetchMedia({ data: { page } });
    if (page > result.totalPages) throw notFound();
    return result;
  },
  head: ({ params }) =>
    pageHead({
      path: `/media/pagina/${params.page}`,
      title: `Media - Página ${params.page}`,
      description: `Imágenes y videos de Boulevard Huidobro. Página ${params.page}.`,
    }),
  component: MediaPage,
});

function MediaPage() {
  const { items, totalItems, totalPages } = Route.useLoaderData();
  const { page } = Route.useParams();

  return (
    <>
      <h1 className="sr-only">Media</h1>
      <MediaGallery page={page} items={items} totalItems={totalItems} />
      <Pagination section="media" page={page} totalPages={totalPages} />
    </>
  );
}
