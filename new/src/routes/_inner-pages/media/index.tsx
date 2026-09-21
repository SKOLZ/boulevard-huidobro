import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_inner-pages/media/")({
  component: MediaPage,
});

function MediaPage() {
  return (
    <section className="container">
      <h1>Media</h1>
      <p>Próximamente.</p>
    </section>
  );
}
