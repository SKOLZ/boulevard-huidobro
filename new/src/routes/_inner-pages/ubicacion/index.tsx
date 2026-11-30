import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "../../../site";

export const Route = createFileRoute("/_inner-pages/ubicacion/")({
  head: () => pageHead({ path: "/ubicacion", title: "Ubicación" }),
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
