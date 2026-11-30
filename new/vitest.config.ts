import { defineConfig } from "vitest/config";

// Separate from vite.config.ts so unit tests don't load the Start plugin or prerender.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    include: ["src/**/*.test.ts"],
  },
});
