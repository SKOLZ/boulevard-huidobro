import { Link } from "@tanstack/react-router";
import cn from "classnames";
import type { ReactNode } from "react";
import styles from "./styles.module.css";

export function InnerPageShell({ children }: { children: ReactNode }) {
  return (
    <>
      <Link to="/">
        <img
          src="/logo.svg"
          alt="Boulevard Huidobro"
          width={630}
          height={170}
          className={cn(styles.logo, "vt-logo")}
        />
      </Link>
      <section className={cn(styles.container, "container")}>
        {children}
      </section>
    </>
  );
}
