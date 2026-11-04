import { createFileRoute } from "@tanstack/react-router";
import { NotFound } from "../../components/NotFound";

export const Route = createFileRoute("/_inner-pages/404")({
  head: () => ({
    meta: [
      { title: "Página no encontrada | Boulevard Huidobro" },
      {
        name: "description",
        content: "La página que buscas no existe o cambió de dirección.",
      },
    ],
  }),
  component: NotFound,
});
