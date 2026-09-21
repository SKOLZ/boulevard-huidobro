import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/_inner-pages/contacto/")({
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
