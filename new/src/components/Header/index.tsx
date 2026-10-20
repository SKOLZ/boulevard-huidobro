import { Link } from "@tanstack/react-router";
import cn from "classnames";
import { useEffect, useState } from "react";
import styles from "./header.module.css";

const NAV_LINKS = [
  { to: "/novedades", label: "Novedades" },
  { to: "/proyecto", label: "Proyecto" },
  { to: "/ubicacion", label: "Ubicacion" },
  { to: "/media", label: "Media" },
  { to: "/contacto", label: "Contacto" },
] as const;

export default function Header() {
  const [lastHovered, setLastHovered] = useState<string | null>(null);
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (!isHovering) {
      timeout = setTimeout(() => {
        setLastHovered(null);
      }, 300);
    }
    return () => {
      if (timeout) {
        clearTimeout(timeout);
      }
    };
  }, [isHovering]);

  const handleMouseEnter = (to: string) => {
    setIsHovering(true);
    setLastHovered(to);
  };

  const handleMouseLeave = () => {
    setIsHovering(false);
  };

  return (
    <header>
      <nav>
        <ul className={styles.nav}>
          {NAV_LINKS.map((link) => {
            const isLastHovered = lastHovered === link.to;
            return (
              <li
                key={link.to}
                className={cn(
                  styles.navItem,
                  isLastHovered && styles.lastHovered,
                )}
                onMouseEnter={() => handleMouseEnter(link.to)}
                onMouseLeave={handleMouseLeave}
              >
                <Link
                  to={link.to}
                  className={styles.navLink}
                  activeProps={{
                    className: `${styles.navLink} ${styles.active}`,
                  }}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
