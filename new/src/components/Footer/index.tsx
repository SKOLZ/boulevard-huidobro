import SkolzDesign from "#/assets/SKZ-DSGN.svg?react";

import styles from "./footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerLeft}>
        <img
          src="/giusa.png"
          alt="Giusa"
          width={80}
          height={82}
          className={styles.footerLogo}
        />
        <span className={styles.footerText}>
          Gestion Integral de Urbanismo SA
        </span>
      </div>
      <a
        target="_blank"
        rel="noopener"
        href="https://skolz.dev.ar"
        className={styles.footerCredit}
      >
        <SkolzDesign />
      </a>
    </footer>
  );
}
