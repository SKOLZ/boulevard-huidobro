import { Link, useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import CloseIcon from "#/assets/icons/close.svg?react";
import MenuIcon from "#/assets/icons/menu.svg?react";
import { NAV_LINKS } from "../nav-links";
import styles from "./styles.module.css";

const DRAWER_ID = "mobile-menu";

// A native popover, because 404.html ships without JS and still needs a menu.
export function MobileMenu() {
  const router = useRouter();
  const drawerRef = useRef<HTMLDivElement>(null);

  // Hiding the drawer mid-transition would make the browser skip the animation.
  useEffect(
    () =>
      router.subscribe("onResolved", async () => {
        await document.activeViewTransition?.finished;
        drawerRef.current?.hidePopover();
      }),
    [router],
  );

  return (
    <div className={styles.mobileMenu}>
      <button
        type="button"
        className={styles.iconButton}
        popoverTarget={DRAWER_ID}
        aria-label="Abrir menú"
      >
        <MenuIcon className={styles.icon} aria-hidden="true" />
      </button>
      <div
        ref={drawerRef}
        id={DRAWER_ID}
        popover="auto"
        className={styles.drawer}
      >
        {/* Not ::backdrop: page transitions would paint the content above it. */}
        <button
          type="button"
          className={styles.backdrop}
          popoverTarget={DRAWER_ID}
          popoverTargetAction="hide"
          tabIndex={-1}
          aria-hidden="true"
        />
        <nav className={styles.panel} aria-label="Menú principal">
          <button
            type="button"
            className={styles.iconButton}
            popoverTarget={DRAWER_ID}
            popoverTargetAction="hide"
            aria-label="Cerrar menú"
          >
            <CloseIcon className={styles.icon} aria-hidden="true" />
          </button>
          <ul className={styles.links}>
            {NAV_LINKS.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={styles.link}
                  activeProps={{ className: styles.active }}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
