import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import cn from "classnames";
import styles from "./layout.module.css";

export const Route = createFileRoute("/_inner-pages")({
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
