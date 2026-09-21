import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_inner-pages/proyecto/")({
  component: ProjectPage,
});

function ProjectPage() {
  return (
    <section className="container">
      <h1>Proyecto</h1>
      <p>Próximamente.</p>
    </section>
  );
}
