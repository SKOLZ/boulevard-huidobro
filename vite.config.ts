import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import svgr from "vite-plugin-svgr";
import { SITE_URL } from "./src/site.ts";

const notFoundHtmlPath = fileURLToPath(
  new URL("./dist/client/404.html", import.meta.url),
);

function stripScripts(html: string) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "")
    .replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g, "");
}

export default defineConfig(({ mode }) => {
  // Vite only exposes VITE_* vars; server functions read these from process.env at prerender time.
  const env = loadEnv(mode, process.cwd(), "");

  for (const key of [
    "STORYBLOK_TOKEN",
    "STORYBLOK_REGION",
    "STORYBLOK_VERSION",
    "TURNSTILE_SECRET_KEY",
    "HEROTOFU_API_URL",
  ] as const) {
    const value = env[key];
    if (value !== undefined) process.env[key] = value;
  }

  return {
    resolve: { tsconfigPaths: true },
    plugins: [
      svgr(),
      devtools(),
      tanstackStart({
        router: {
          routeToken: "layout", // Configures TanStack Router to use layout.tsx
        },
        prerender: {
          enabled: true,
          autoSubfolderIndex: false,
          autoStaticPathsDiscovery: false,
          crawlLinks: true,
          concurrency: 4,
          failOnError: true,
        },
        sitemap: { host: SITE_URL },
        pages: [
          { path: "/" },
          {
            path: "/404",
            sitemap: { exclude: true },
            prerender: {
              outputPath: "/404.html",
              // Pages serves 404.html at any unknown URL, where the router
              // would hydrate a different route. Ship it without JS instead.
              onSuccess: async ({ html }) => {
                await writeFile(notFoundHtmlPath, stripScripts(html));
              },
            },
          },
        ],
      }),
      viteReact(),
    ],
  };
});
