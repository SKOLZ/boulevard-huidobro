import { TanStackDevtools } from "@tanstack/react-devtools";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { TanStackRouterDevtoolsPanel } from "@tanstack/react-router-devtools";
import Footer from "#/components/Footer";
import Header from "#/components/Header";
import { Toaster } from "#/components/Toaster";
import { SITE_DESCRIPTION, SITE_NAME } from "#/site";
import { NotFound } from "./_inner-pages/-components/NotFound";

import "#/styles/main.css";

import styles from "./root.module.css";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: SITE_NAME },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "es_AR" },
    ],
    links: [
      { rel: "icon", href: "/bh_favicon_v2.svg", type: "image/svg+xml" },
      {
        rel: "apple-touch-icon",
        href: "/bh_favicon_v2_180x180.png",
        sizes: "180x180",
      },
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
        <Toaster />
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
            ]}
          />
        ) : null}
        <Scripts />
      </body>
    </html>
  );
}
