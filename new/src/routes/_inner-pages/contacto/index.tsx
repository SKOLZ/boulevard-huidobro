import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "../../../site";

export const Route = createFileRoute("/_inner-pages/contacto/")({
  head: () => pageHead({ path: "/contacto", title: "Contacto" }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <section className="container">
      <h1>Contacto</h1>
      <p>Próximamente.</p>
    </section>
  );
}
