import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "./_inner-pages/-components/NotFound";

export const Route = createFileRoute("/404")({
  head: () => ({
    meta: [
      { title: "Página no encontrada | Boulevard Huidobro" },
      {
        name: "description",
        content: "La página que buscas no existe o cambió de dirección.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: NotFound,
});
