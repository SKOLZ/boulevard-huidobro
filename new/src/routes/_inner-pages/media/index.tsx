import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "../../../site";

export const Route = createFileRoute("/_inner-pages/media/")({
  head: () => pageHead({ path: "/media", title: "Media" }),
  component: MediaPage,
});

function MediaPage() {
  return (
    <section className="container">
      <h1>Media</h1>
      <p>Próximamente.</p>
    </section>
  );
}
