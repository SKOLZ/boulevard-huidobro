import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_inner-pages/ubicacion/")({
  component: LocationPage,
});

function LocationPage() {
  return (
    <section className="container">
      <h1>Ubicación</h1>
      <p>Próximamente.</p>
    </section>
  );
}
