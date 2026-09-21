import SkolzDesign from '#/assets/SKZ-DSGN.svg?react';

import styles from "./footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerLeft}>
        <img src="/giusa.png" alt="Giusa" className={styles.footerLogo} />
        <span className={styles.footerText}>
          Gestion Integral de Urbanismo SA
        </span>
      </div>
      <div className={styles.footerCredit}>
        <SkolzDesign/>
      </div>
    </footer>
  );
}
