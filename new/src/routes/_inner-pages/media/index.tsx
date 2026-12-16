import { createFileRoute } from "@tanstack/react-router";
import { fetchMedia } from "#/services/media";
import { pageHead } from "#/site";
import { Pagination } from "../-components/Pagination";
import { MediaGallery } from "./-components/MediaGallery";

export const Route = createFileRoute("/_inner-pages/media/")({
  loader: () => fetchMedia({ data: { page: 1 } }),
  head: () =>
    pageHead({
      path: "/media",
      title: "Media",
      description: "Imágenes y videos de Boulevard Huidobro.",
    }),
  component: MediaIndex,
});

function MediaIndex() {
  const { items, totalItems, totalPages } = Route.useLoaderData();

  return (
    <>
      <h1 className="sr-only">Media</h1>
      <MediaGallery page={1} items={items} totalItems={totalItems} />
      <Pagination section="media" page={1} totalPages={totalPages} />
    </>
  );
}
