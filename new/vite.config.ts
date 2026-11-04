import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import svgr from "vite-plugin-svgr";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");

  for (const key of ["STORYBLOK_TOKEN", "STORYBLOK_REGION"] as const) {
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
          autoStaticPathsDiscovery: false,
          crawlLinks: true,
          concurrency: 4,
          failOnError: true,
        },
        pages: [
          { path: "/" },
          {
            path: "/404",
            prerender: { enabled: true, outputPath: "/404.html" },
          },
        ],
      }),
      viteReact(),
    ],
  };
});
