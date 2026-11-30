import {
  type ErrorComponentProps,
  Link,
  useRouter,
} from "@tanstack/react-router";

export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter();

  return (
    <section>
      <h1>No pudimos cargar esta página</h1>
      <p>Intenta nuevamente en unos segundos.</p>
      {import.meta.env.DEV ? (
        <pre>{error instanceof Error ? error.message : String(error)}</pre>
      ) : null}
      <button type="button" onClick={() => router.invalidate()}>
        Reintentar
      </button>
      <Link to="/">Ir al inicio</Link>
    </section>
  );
}
