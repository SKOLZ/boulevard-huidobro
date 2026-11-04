# Feature: Static Cloudflare Pages + Storyblok deploy hook

## Objective

Replace the Cloudflare Workers SSR deployment (edge cache + tag purge + webhook Worker) with a fully static TanStack Start build hosted on Cloudflare Pages. The site is rebuilt only when Storyblok publishes/unpublishes content (Pages Deploy Hook) or when the project is redeployed.

## Problem / Why

The current setup straddles two cache models: Workers Cache (not actually enabled in `wrangler.jsonc`, and unavailable in the pinned workerd) and the zone purge API (`CLOUDFLARE_ZONE_ID` / `CLOUDFLARE_API_TOKEN`, custom domain required). That is the source of the complexity. A static build removes the runtime cache, the purge path, the webhook Worker, and all related secrets. Cloudflare Pages free is commercial-friendly; Vercel Hobby is non-commercial only.

## Scope

In scope:
- TanStack Start static prerendering with build-time route enumeration.
- Build-time Storyblok data through `@tanstack/start-static-server-functions` (`staticFunctionMiddleware`).
- Path-based news pagination (`/novedades`, `/novedades/pagina/$page`); no in-memory pagination.
- Explicit enumeration of every list page and every story slug at build time.
- Remove Workers runtime, Wrangler config, edge cache, tag purge, and webhook route.
- Static 404 page and asset cache headers for Pages.
- README deployment instructions for Pages.

Out of scope:
- UI redesign or copy changes.
- Storyblok schema/content model changes.
- New features.
- Commits (standing user constraint from 2026-10-13).

## Constraints

- Hosted on Cloudflare Pages Free: 500 builds/month, 20k files, 25 MiB/file. Static requests/bandwidth are free.
- No tests (no test runner in the project) and no commits.
- `STORYBLOK_TOKEN` / `STORYBLOK_REGION` are build-time only; never in the client bundle.
- Route enumeration is explicit; do not use client-side slicing to simulate pagination.
- Keep visual output and URLs identical except pagination moves from `?page=N` to `/novedades/pagina/N`.
- Keep the existing rich-text/media rendering untouched.

## Technical decisions

- `@tanstack/start-static-server-functions@1.167.44` is peer-compatible with the installed `@tanstack/react-start@1.169.4`. `staticFunctionMiddleware` must be the final middleware on both news server functions.
- `vite.config.ts` loads env with `loadEnv(mode, process.cwd(), "")` and copies `STORYBLOK_TOKEN`/`STORYBLOK_REGION` into `process.env` for both dev SSR and build.
- `autoStaticPathsDiscovery` is disabled; `/` is the explicit crawl entry and `/404` is explicit. All other routes are discovered by `crawlLinks: true` following internal `<a href>` links from `/` (Header → static pages, `NewsList` → details and pagination). Keep `failOnError: true` so a missing or broken linked page fails the build.
- `/404` is emitted with `prerender.outputPath: "/404.html"` so Pages serves it for unknown paths.
- The old `prerender-paths.ts` helper was removed as redundant. If a future route is not reachable from a rendered link, add it explicitly to `prerender.pages`.
- Deleting `worker-configuration.d.ts` removes the `process.env` declaration. Add `"node"` to `tsconfig.compilerOptions.types` (already a dev dependency) and verify `tsc`.
- News pagination: page 1 stays `/novedades`; pages 2..N are `/novedades/pagina/N`. Previous from page 2 goes to `/novedades`; other previous/next links use the `$page` route. Old `?page=N` URLs are not redirected (site is pre-launch).
- `zod` is only used by the removed search schema; remove it from dependencies if nothing else imports it.
- Keep `NewsMediaPreview` and the rich-text rendering untouched.
- Non-route components inside `routes` use the `-components` private folder; `routeFileIgnorePrefix: "-"` (the default) makes the router skip any `-`-prefixed entry, so future `-utils` folders work too. The bare `_` prefix is reserved for pathless layouts (`_inner-pages`) and cannot be used as the ignore prefix.

## Tasks

- [x] T1: Add `@tanstack/start-static-server-functions`; remove `@cloudflare/vite-plugin`, `wrangler`, and `zod`; clean the Wrangler-only build entries.
- [x] T2: Add `src/integrations/storyblok/config.ts` (`readStoryblokConfig`) and use it from `client.ts`; update the error message for Pages build env.
- [x] T3: Add `src/services/news/constants.ts`; make `fetchNewsStories`/`fetchNewsStory` static server functions; remove cache tagging/headers.
- [x] T4: Discover dynamic news routes by crawling the rendered link graph (`crawlLinks: true`); `/404` stays explicit. The initial `prerender-paths.ts` helper was removed as redundant.
- [x] T5: Enable `prerender` in `vite.config.ts` (`loadEnv`, `crawlLinks: true`, `autoStaticPathsDiscovery: false`, explicit `/` + 404 output, `failOnError: true`) and remove the Cloudflare plugin.
- [x] T6: Path-based pagination: shared `NewsList`, new `pagina/$page` route, update `index.tsx` and `$slug.tsx`.
- [x] T7: Delete `src/integrations/cloudflare/*`, `integrations/storyblok/tags.ts`, `routes/api/storyblok-webhook.ts`, `wrangler.jsonc`, `worker-configuration.d.ts`; fix TS env typing.
- [x] T8: Add `src/components/NotFound`, root/inner `notFoundComponent`, `src/routes/_inner-pages/404.tsx` prerendered to `404.html`, and `public/_headers`.
- [x] T9: Update `README.md` deployment section, `package.json` scripts, and `tsr.config.json`.
- [x] T10: Verify build, static output, local static serving, typecheck, and lint.

## Route declaration

All tasks: delegated direct (writer). Trigger: 2+ non-trivial files, architecture/config migration.

## Acceptance criteria

- `pnpm build` succeeds and emits static HTML for `/`, `/novedades`, `/novedades/pagina/N`, every `/novedades/<slug>`, and `404.html`.
- Static server function JSON assets exist and the prerendered HTML contains the news content.
- No `@cloudflare/vite-plugin`, `wrangler`, Workers cache/purge, or webhook code remains.
- No `STORYBLOK_TOKEN` or `storyblok-js-client` code in the client bundle.
- `pnpm exec tsc --noEmit` has only the pre-existing `Footer/index.tsx` unused `Link` error.
- Biome passes on every changed file.
- Local static server serves the enumerated routes with HTTP 200.

## Verification

- `pnpm generate-routes`: pass with the default `routeFileIgnorePrefix: "-"` ignoring the non-route `-components` directory; the bare `_` prefix is reserved for pathless layouts and is rejected by the generator. Only the pre-existing router-generator Node circular-dependency warning remains.
- `pnpm build`: pass with `crawlLinks: true`; 18 prerendered pages, 18 HTML files, 12 static server-function JSON assets.
- Prerendered routes: `/`, `/404.html`, `/contacto/`, `/media/`, `/novedades/`, `/novedades/pagina/2/`, `/novedades/noticia-01..10/`, `/proyecto/`, `/ubicacion/`.
- `pnpm exec tsc --noEmit`: only the pre-existing `Footer/index.tsx` unused `Link` error.
- `pnpm exec biome check` on the changed files: pass.
- `grep` for `STORYBLOK_TOKEN` / `storyblok-js-client` in `dist/client`: no output.
- Static server (`python3 -m http.server`): `/`, `/novedades`, `/novedades/pagina/2`, `/novedades/noticia-10`, `/404.html` all HTTP 200.
- Content: page 1 has `noticia-06..10` + next link; page 2 has `noticia-01..05` + previous link; detail title and 404 copy render.

## Progress

- 2026-11-01: Feature created; exploration complete. Pagination will be enumerated at build time, not sliced in memory.
- 2026-11-01: Implemented and verified. No commits per user constraint. Pages settings: root `new`, build `pnpm build`, output `dist/client`, env `STORYBLOK_TOKEN` + `STORYBLOK_REGION`, Deploy Hook in Storyblok for publish/unpublish.
- 2026-11-03: Renamed the non-route component folder from `_components` to `-components`; `routeFileIgnorePrefix: "-"` (default) now covers `-components` and future private folders such as `-utils`. `_inner-pages` remains a pathless layout; `(homepage)` remains a route group.
- 2026-11-03: Simplified prerender: removed `src/services/news/prerender-paths.ts`, set `crawlLinks: true`, disabled `autoStaticPathsDiscovery`, and kept only `/` + `/404` explicit. The crawl starts at `/`, follows the Header to static pages, and follows `NewsList` to details and pagination; build verified 18 pages / 18 HTML.
- Known non-fatal warnings: Vite notes extensionless imports in the config loader (future native-loader migration); the router-generator emits a Node circular-dependency warning. Neither affects output.
- Next step: create the Cloudflare Pages project and wire the Storyblok webhook; no further code changes required.
