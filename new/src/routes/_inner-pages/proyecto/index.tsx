import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "../../../site";

export const Route = createFileRoute("/_inner-pages/proyecto/")({
  head: () => pageHead({ path: "/proyecto", title: "Proyecto" }),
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
