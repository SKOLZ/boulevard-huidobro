import { createFileRoute, Link, Outlet } from '@tanstack/react-router'
import styles from './layout.module.css';

export const Route = createFileRoute('/_inner-pages')({
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <>
      <Link to="/">
        <img
          src="/logo.svg"
          alt="Boulevard Huidobro"
          className={styles.logo}
        />
      </Link>
      <section className="container">
        <Outlet />
      </section>
    </>
  );
}
