import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/novedades/")({
  component: NewsPage,
});

function NewsPage() {
  return (
    <main className="container">
      <h1>Novedades</h1>
      <p>Bienvenidos a Boulevard Huidobro.</p>
    </main>
  );
}
