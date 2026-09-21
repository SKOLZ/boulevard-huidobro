import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/media/")({
  component: MediaPage,
});

function MediaPage() {
  return (
    <main className="container">
      <h1>Media</h1>
      <p>Próximamente.</p>
    </main>
  );
}
