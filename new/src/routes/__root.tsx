import { TanStackDevtools } from "@tanstack/react-devtools";
import {
  createRootRouteWithContext,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import Footer from "../components/Footer";
import Header from "../components/Header";
import { NotFound } from "../components/NotFound";

import TanStackQueryDevtools from "../integrations/tanstack-query/devtools";

import "../styles/main.css";

import type { QueryClient } from "@tanstack/react-query";
import styles from "./root.module.css";

interface MyRouterContext {
  queryClient: QueryClient;
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Boulevard Huidobro" },
    ],
    links: [
      {
        rel: "preload",
        href: "/urbanist.woff2",
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
        // highest priority for LCP text
        fetchPriority: "high",
      },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
});

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body className={styles.root}>
        <Header />
        <main className={styles.main}>{children}</main>
        <Footer />
        {/* import.meta.env.DEV is statically replaced, so this is dropped
            entirely from production and prerendered output. */}
        {import.meta.env.DEV ? (
          <TanStackDevtools
            config={{ position: "bottom-right" }}
            plugins={[
              {
                name: "Tanstack Router",
                render: <TanStackRouterDevtoolsPanel />,
              },
              TanStackQueryDevtools,
            ]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  );
}
