import { Link } from "@tanstack/react-router";
import cn from "classnames";
import { useEffect, useRef, useState } from "react";
import styles from "./header.module.css";
import { MobileMenu } from "./MobileMenu";
import { NAV_LINKS } from "./nav-links";

export default function Header() {
  const [lastHovered, setLastHovered] = useState<string | null>(null);
  const clearTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(clearTimer.current), []);

  const handleMouseEnter = (to: string) => {
    clearTimeout(clearTimer.current);
    setLastHovered(to);
  };

  // Keeps the highlight anchored to the last item while it fades out.
  const handleMouseLeave = () => {
    clearTimer.current = setTimeout(() => setLastHovered(null), 300);
  };

  return (
    <header className={styles.header}>
      <MobileMenu />
      <nav className={styles.desktopNav}>
        <ul className={styles.nav}>
          {NAV_LINKS.map((link) => (
            <li
              key={link.to}
              className={cn(
                styles.navItem,
                lastHovered === link.to && styles.lastHovered,
              )}
              onMouseEnter={() => handleMouseEnter(link.to)}
              onMouseLeave={handleMouseLeave}
            >
              <Link
                to={link.to}
                className={styles.navLink}
                activeProps={{ className: styles.active }}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
