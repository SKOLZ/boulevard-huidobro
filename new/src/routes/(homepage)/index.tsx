import { createFileRoute } from "@tanstack/react-router";
import { pageHead } from "../../site";

import styles from "./home.module.css";

export const Route = createFileRoute("/(homepage)/")({
  head: () => pageHead({ path: "/" }),
  component: HomePage,
});

function HomePage() {
  return (
    <section className={styles.home}>
      <img
        src="/logo.svg"
        alt="Boulevard Huidobro"
        width={630}
        height={170}
        className={`${styles.homeLogo} vt-logo`}
      />
    </section>
  );
}
