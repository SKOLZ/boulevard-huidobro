# Boulevard Huidobro website

A fully static site built with TanStack Start. Content comes from Storyblok at build time, and the output is deployed to Cloudflare Pages. Publishing in Storyblok triggers a full rebuild, so there is no server, runtime cache, or purge step.

## Quick path

1. Install dependencies: `pnpm install`
2. Create `new/.env` with the Storyblok **public** token and region:
   ```
   STORYBLOK_TOKEN=...
   STORYBLOK_REGION=eu
   ```
3. Start the dev server: `pnpm dev` (http://localhost:3000)
4. Before pushing, run: `pnpm check && pnpm typecheck && pnpm test && pnpm build`

## Scripts

| Script | What it does |
|--------|--------------|
| `pnpm dev` | Dev server with live Storyblok data |
| `pnpm build` | Prerenders every page into `dist/client` |
| `pnpm preview` | Serves the last build locally |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Vitest unit tests (`src/**/*.test.ts`) |
| `pnpm check` | Biome lint + format check (`pnpm format` / `pnpm lint` run them separately) |
| `pnpm generate-routes` | Regenerates `src/routeTree.gen.ts` (the build also does this) |

## How it works

| Topic | Decision |
|-------|----------|
| Rendering | Every page is prerendered at build time. Pages are discovered by crawling links from `/`, so a page must be linked to be built. |
| URLs | Pages are written as `<path>.html` (`autoSubfolderIndex: false`), which Cloudflare Pages serves at `/<path>` with no trailing slash. |
| Data | Server functions in `src/services` use `staticFunctionMiddleware`: Storyblok is only called during the build, and the results are saved as JSON under `/__tsr/` for client-side navigation. |
| Loader data | Each route gets only what it renders (`NewsSummary` for lists, `NewsDetail` for articles). Rich text is turned into HTML and excerpts at build time. |
| Content updates | Storyblok webhook → Cloudflare Pages Deploy Hook → full rebuild. |
| Assets | Every asset is either local (`public/`) or a Storyblok asset. `StoryblokImage` uses the Storyblok Image Service, and the CSP in `public/_headers` blocks any other host. |
| 404 | `404.html` ships without JavaScript, because Pages serves it at any unknown URL, where the router would hydrate a different route. |
| SEO | `pageHead()` in `src/site.ts` builds the title, description, Open Graph tags, and canonical for each route. `sitemap.xml` is generated; `public/robots.txt` points to it. |

## Project layout

```
src/
  components/      Shared UI (Header, Footer, StoryblokImage)
  integrations/    Storyblok client and image URL helpers
  services/news/   News server functions, types, constants
  routes/          File-based routes; route-only UI lives in `-components/`
  utils/           Pure helpers (media resolution, rich-text text)
  site.ts          Site name, URL, description, pageHead()
public/            Static files, _headers, robots.txt
```

## Conventions

- Import code outside `src/routes` with the `#/` alias (defined in `tsconfig.json`). Route-local imports stay relative.
- Keep code comments for non-obvious choices only.
- Unit tests sit next to the code they cover (`*.test.ts`).

## Deploy to Cloudflare Pages

| Setting | Value |
|---------|-------|
| Root directory | `new` |
| Build command | `pnpm build` |
| Build output directory | `dist/client` |
| Runtime | Node.js 22 or newer, with pnpm |
| Environment variables | `STORYBLOK_TOKEN` (secret), `STORYBLOK_REGION` |

Automatic rebuilds:

1. Create a Deploy Hook in the Pages project.
2. In Storyblok, open Settings > Webhooks and add the hook URL.
3. Subscribe it to story published, unpublished, deleted, and moved.

The Deploy Hook URL is the only credential, so treat it as a secret. If it leaks, delete the hook and create a new one. Each publish starts one build (the Pages Free plan allows 500 per month).
