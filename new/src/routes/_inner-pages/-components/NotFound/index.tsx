import { Link } from "@tanstack/react-router";
import { InnerPageShell } from "../InnerPageShell";

export function NotFound() {
  return (
    <InnerPageShell>
      <section>
        <h1>No encontramos esta página</h1>
        <Link to="/">Ir al inicio</Link>
      </section>
    </InnerPageShell>
  );
}
