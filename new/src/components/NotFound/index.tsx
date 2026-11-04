import { Link } from "@tanstack/react-router";

export function NotFound() {
  return (
    <section>
      <h1>No encontramos esta página</h1>
      <Link to="/">Ir al inicio</Link>
    </section>
  );
}
