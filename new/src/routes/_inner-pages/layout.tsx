import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import cn from "classnames";
import styles from "./layout.module.css";

export const Route = createFileRoute("/_inner-pages")({
  notFoundComponent: () => (
    <section>
      <h1>No encontramos esta página</h1>
      <Link to="/">Ir al inicio</Link>
    </section>
  ),
  component: RouteComponent,
});

function RouteComponent() {
  return (
    <>
      <Link to="/">
        <img
          src="/logo.svg"
          alt="Boulevard Huidobro"
          className={cn(styles.logo, "vt-logo")}
        />
      </Link>
      <section className={cn(styles.container, "container")}>
        <Outlet />
      </section>
    </>
  );
}
