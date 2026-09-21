import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/proyecto/")({
  component: ProjectPage,
});

function ProjectPage() {
  return (
    <main className="container">
      <h1>Proyecto</h1>
      <p>Próximamente.</p>
    </main>
  );
}
