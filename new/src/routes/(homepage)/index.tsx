import { createFileRoute } from "@tanstack/react-router";

import styles from "./home.module.css";

export const Route = createFileRoute("/(homepage)/")({
  component: HomePage,
});

function HomePage() {
  return (
    <section className={styles.home}>
      <img
        src="/logo.svg"
        alt="Boulevard Huidobro"
        className={`${styles.homeLogo} vt-logo`}
      />
    </section>
  );
}
