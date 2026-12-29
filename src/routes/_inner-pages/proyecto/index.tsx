import { createFileRoute, notFound } from "@tanstack/react-router";
import { RichText } from "#/components/RichText";
import { getShareImageUrl } from "#/integrations/storyblok/image";
import { fetchProject } from "#/services/project";
import { pageHead } from "#/site";

const SHARE_IMAGE =
  "https://a.storyblok.com/f/290735433490244/1200x630/e4c4ca99e0/bh_og.png";

export const Route = createFileRoute("/_inner-pages/proyecto/")({
  loader: async () => {
    const content = await fetchProject();
    if (!content) throw notFound();
    return content;
  },
  head: () =>
    pageHead({
      path: "/proyecto",
      title: "Proyecto",
      description:
        "Conocé Boulevard Huidobro: 60 viviendas de 60 a 150 m² con amenities, cocheras y seguridad las 24 hs. en Parque Saavedra, Buenos Aires.",
      image: getShareImageUrl(SHARE_IMAGE),
    }),
  component: ProjectPage,
});

function ProjectPage() {
  const content = Route.useLoaderData();

  return (
    <>
      <h1 className="sr-only">Proyecto</h1>
      <article className="surface">
        <RichText document={content} />
      </article>
    </>
  );
}
