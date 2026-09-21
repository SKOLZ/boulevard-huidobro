import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/contacto/")({
  component: ContactPage,
});

function ContactPage() {
  return (
    <main className="container">
      <h1>Contacto</h1>
      <p>Próximamente.</p>
    </main>
  );
}
