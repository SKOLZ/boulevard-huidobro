import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_inner-pages/novedades/")({
  component: NewsPage,
});

function NewsPage() {
  return (
    <section className="container">
      <h1>Novedades</h1>
      <p>Bienvenidos a Boulevard Huidobro.</p>
    </section>
  );
}
