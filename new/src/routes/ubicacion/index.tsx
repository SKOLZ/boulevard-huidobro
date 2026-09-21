import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/ubicacion/")({
  component: LocationPage,
});

function LocationPage() {
  return (
    <main className="container">
      <h1>Ubicación</h1>
      <p>Próximamente.</p>
    </main>
  );
}
