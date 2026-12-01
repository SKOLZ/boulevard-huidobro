# Foundations hardening (TanStack Start + Storyblok)

## Objective

Bring the `new/` site in line with TanStack Start and Storyblok best practices for a fully static
Cloudflare Pages deployment: clean URLs, a lean client payload, explicit CMS queries, and solid tooling.

## Problem

A foundations review found trailing-slash URLs on Pages, an unused TanStack Query stack shipped to the
client, full rich-text documents serialized into list pages, implicit Storyblok query params, missing
error boundaries, unoptimized images, thin SEO metadata, and no typecheck or tests in the pipeline.

## Why

The site runs on free static hosting and has to stay cheap and fast. It is also a learning project, so
the foundations should model the recommended patterns.

## Scope and constraints

- Work happens one step at a time. The user reviews each step before the next one starts.
- Never stage or commit. The user commits each step.
- No Visual Editor. Hardcoded pages (`proyecto`, `ubicacion`, `media`, `contacto`) stay hardcoded.
- URLs are always extensionless with no trailing slash, for example `/novedades/<slug>`.
- Keep the full rebuild on publish (Storyblok webhook → Pages Deploy Hook). No per-page regeneration.
- Step 12 needs Storyblok schema changes by the user first.

## Checks (every step)

`pnpm exec tsc --noEmit`, `pnpm check`, `pnpm build`, plus the step-specific check.

## Tasks

- [x] T1: Clean URLs. `prerender.autoSubfolderIndex: false` emits `<path>.html`, which Pages serves at the extensionless URL.
- [x] T1b: Fix the React #418 hydration mismatch on `404.html` when it's served at unknown URLs (pre-existing, found during T1).
- [x] T2: Remove the unused TanStack Query/Form stack. Use router `defaultStaleTime: Infinity`.
- [x] T3: Loader DTOs per use case. Compute the excerpt, HTML, and description in server functions.
- [x] T4: Explicit Storyblok params (`sort_by`, `version`), region validation, slug validation, `params.parse` for pagination.
- [x] T5: Router `defaultErrorComponent` (also covers the root route).
- [x] T6: `StoryblokImage` (Image Service, srcset, width/height). Add dimensions to static images.
- [x] T7: SEO: default description, canonical, og tags, sitemap, robots.txt.
- [x] T8: Security headers in `public/_headers`.
- [x] T6c: Assume assets are local or Storyblok-only; drop the external-URL guard, simplify NewsMedia, tighten the CSP.
- [x] T6b (superseded by T6c): Rich-text `optimizeImage` and `StoryblokImage` must only rewrite Storyblok asset URLs (found during T8).
- [x] T9: Code hygiene: `#/*` alias only, Footer import, CSS hover in Header, `Intl` date, export style.
- [~] T10: Skipped by user decision (2026-11-30): keep route UI in `-components`, leave news logic where it is.
- [x] T11: Tooling: pin `@tanstack/*`, devtools to devDependencies, typecheck/test scripts, Vitest, docs cleanup.
- [x] T12: Storyblok schema-dependent changes: `full_slug` folder, Blocks media field plus CLI-generated types.

## Route declaration

All tasks are direct inline: small, already-understood edits that the user reviews one at a time.

## Progress

- 2026-11-27: Feature created from the foundations review.
- 2026-11-27 T1 done (not committed). `pnpm build` passed and emitted 20 `.html` files (for example
  `novedades/noticia-01.html`, `novedades/pagina/2.html`). `wrangler pages dev` results: extensionless
  URLs return 200; `/x/` and `/x.html` return 308 to `/x`; unknown URLs return 404. `/assets/*` is
  immutable. Biome passed on `vite.config.ts`. `tsc` has only the pre-existing Footer unused `Link`
  error (T9). Headless Chromium: `/novedades/noticia-01` hydrates cleanly, but `/no-existe` (serving
  `404.html`) throws React #418, which is T1b.
- 2026-11-27 T1b done (not committed). The router hydrates from `window.location`, so no prerendered
  page can hydrate at every unknown URL. Matching the markup still threw #418, and the SPA shell
  (`spa.maskPath`) still threw #418. Unknown slugs also matched `$slug` and fetched missing static JSON
  (the static fetcher doesn't check `res.ok`). Fix: prerender `/404` → `404.html`, then strip its
  scripts and modulepreload links in `onSuccess`. `NotFound` now wraps itself in the new
  `InnerPageShell`, and the `/404` route moved to the root. Verified with wrangler + headless Chromium:
  `/no-existe`, `/novedades/no-existe`, `/novedades/pagina/99` return 404 with the not-found page and
  no console errors; content pages hydrate cleanly. `tsc` has only the pre-existing Footer error;
  Biome is clean.
- 2026-11-27 T2 done (not committed). Removed `src/integrations/tanstack-query`, the SSR-query setup,
  the Query devtools plugin, and the `@tanstack/react-query`, `-devtools`, `react-router-ssr-query`, and
  `react-form` packages. The router has no context; the root uses `createRootRoute`;
  `defaultStaleTime: Infinity` replaces `defaultPreloadStaleTime: 0`. Client JS went from 410,891 to
  383,724 bytes (entry 93.9 KB gzip), with no `QueryClient` in the assets. CDP navigation test on wrangler:
  hovering page 2 fetches its static JSON once, the click and later revisits reuse it, and there are no
  console errors. `tsc`: only the Footer error. `pnpm check` fails only on Footer plus `dist/**/index.html`,
  which `biome.json` includes by mistake (T11).
- 2026-11-27 T3 done (not committed). `NewsStory` was split into `NewsSummary` (with an `excerpt`) and
  `NewsDetail` (with `html` and a `description` of about 160 characters, cut at a word boundary). Both are
  computed inside the server functions. `utils/rich-text.ts` is now a pure `htmlToText`. The card reads
  `item.excerpt`; `$slug` renders `story.html` and uses `description` in `head`. Results: rich-text nodes in
  list/detail HTML 6/2 → 0; `novedades.html` 23.8 KB → 19.9 KB; `renderRichText` is no longer in any client
  asset; client JS 383.7 KB → 374.0 KB. CDP test: excerpts render, client navigation to a detail page
  renders the article HTML, no console errors. `tsc`: only the Footer error.
- 2026-11-27 T4 done (not committed). `version: "published"` is set on both queries and
  `sort_by: "first_published_at:desc"` on the list. `publishedAt` now maps `first_published_at` (it was
  `published_at`, which changes on every republish: noticia-10 showed 05.11.2026 instead of 23.09.2026).
  `STORYBLOK_REGION` is validated against eu/us/ap/ca/cn. Both server fn validators reject bad input
  (page must be an integer ≥ 1; slug must match `/^[a-z0-9_-]+$/i`) instead of coercing it.
  `pagina/$page` uses `params.parse`/`stringify`, so `page` is a number in the loader, the component,
  and Pagination's `<Link params>`. Build: 20 HTML files, same order (10…1). CDP test: pagination +
  detail navigation work with no errors; `/novedades/pagina/{1,5,abc}` return 404 and `/4` returns 200.
  Biome findings left: Footer (T9) and `main.css` view-transition selectors flagged by
  `noUnknownTypeSelector`, which was already the case (T11).
- 2026-11-27 T5 done (not committed). Added `RouteError` in `_inner-pages/-components` (message,
  `router.invalidate()` retry, home link, error text in dev only) and registered it as the router
  `defaultErrorComponent`. No separate root `errorComponent`, because the default already applies to
  routes without one. CDP test with static JSON blocked: clicking a story shows the error inside the
  inner layout (one logo), and after unblocking, "Reintentar" loads the story. `tsc`: only the Footer
  error; Biome is clean on the changed files.
- 2026-11-28 T6 done (not committed). Added `integrations/storyblok/image.ts` (Image Service URL,
  dimensions parsed from `/f/<space>/<W>x<H>/` when present) and `components/StoryblokImage` (srcset,
  sizes, optional aspect-ratio crop with `/smart`, width/height). `NewsMediaPreview` takes
  `variant: "card" | "detail"` instead of `lazy`. Rich-text images use `renderRichText`'s `optimizeImage`
  with the same `DETAIL_IMAGE` widths; the helper's filter order matches the renderer's so the URLs
  dedupe. Static logo (630×170) and footer logo (80×82) have dimensions, and the reset adds
  `img { height: auto }`. Seed assets have no `WxH` in their URL, so detail images have no intrinsic
  size. Measured with headless Chrome on wrangler at 1x, 3 runs each: `/novedades` image bytes
  315 KB → 21 KB (67 KB at 2x); `/novedades/noticia-10` 165 KB → 140 KB. CLS was already 0 locally
  before and after, so there is no measurable change on a fast network. Screenshots match except the T4
  date fix. Lighthouse was not run (not installed). `tsc`: only the Footer error.
- 2026-11-30 T7 done (not committed). The origin `https://www.boulevardhuidobro.com.ar` (from the user)
  is a constant in `src/site.ts`, not an env var: canonicals must point to production on preview builds
  too. `pageHead({ path, title, description, image, type })` emits title, description, og:type/title/
  description/url/image, and a canonical link. The root adds the default description, og:site_name, and
  og:locale es_AR. Every leaf route uses `pageHead`; `/404` adds `robots: noindex`. The share image is a
  Storyblok `/m/1200x630/smart` JPEG, or the YouTube `hqdefault` thumbnail. The built-in sitemap is
  enabled (`sitemap.host`, `/404` excluded) and `public/robots.txt` points to it. Notes: route meta
  dedupes by name/property (the deepest route wins), but `links` concatenate, so canonical only comes
  from leaf routes. Build: 20 HTML files, 19 sitemap URLs (no 404). CDP: client navigation keeps exactly
  one canonical, and og:url/og:image update. The share image returns 200 image/jpeg 1200×630. The
  sitemap builder also writes a public `pages.json`. `lastmod` is the build date for every URL. The
  default description copy needs the user's review.
- 2026-11-30 T8 done (not committed). `public/_headers` `/*` adds nosniff, a strict-origin-when-cross-origin
  referrer policy, a Permissions-Policy, and a CSP. The CSP allows `script-src 'self' 'unsafe-inline'`
  (TanStack's inline hydration scripts vary per page, so no hash or nonce is possible on static hosting),
  `style-src 'self'`, `img-src`/`media-src 'self' https:` (content already uses external media hosts),
  `frame-src` YouTube only, and `object-src 'none'`, `base-uri`/`form-action 'self'`,
  `frame-ancestors 'none'`. Wrangler serves it on HTML, assets, and the 404. CDP test on 8 pages
  (home, list, page 2, photo story, 2 video stories, contacto, 404): no CSP violations, and both videos
  play. YouTube iframe untested: no story has a YouTube URL. Found: `/favicon.ico` 404s (the site has no
  favicon, which was already the case), and T6's rich-text `optimizeImage` appends `/m/...` to non-Storyblok
  URLs (noticia-03/07 contain an `<img>` pointing at an external `.mp4`), so T6b was added.
- 2026-11-30 T6b done (not committed). `isStoryblokAsset` (a.storyblok.com, a-xx.storyblok.com,
  a.storyblokchina.cn) now guards every URL rewrite. `StoryblokImage` renders a plain `<img>` for
  external URLs; `getShareImageUrl` returns them unchanged; `renderNewsHtml` uses a custom rich-text
  `image` renderer that re-renders the node with `optimizeImage` only for Storyblok assets.
  Build: noticia-03/07 keep their original external URLs, and noticia-10's Storyblok images keep
  srcset/WebP. `tsc` exit 0 (the user fixed Footer in their commits). Those two `<img>`s still fail: a
  content issue (an `<img>` pointing at a Google Storage `.mp4` that returns 403). Editors should remove
  them from the rich text in noticia-03 and noticia-07.
- 2026-11-30 T6c done (not committed). User decision: every asset is local or Storyblok. The `media`
  field already has `allow_external_url: false`. Restored `StoryblokImage`, `integrations/storyblok/image.ts`,
  and `services/news/index.ts` to HEAD (drops `isStoryblokAsset` and the custom rich-text image renderer;
  `optimizeImage` is used directly again). `NewsMedia` lost its `string` variant, and `resolveNewsMedia`
  lost its `typeof` branches. CSP: `img-src 'self' data: https://a.storyblok.com https://i.ytimg.com`,
  `media-src 'self' https://a.storyblok.com`. Content (user-approved, via the Storyblok MCP): the
  noticia-03 and noticia-07 media (MDN videos) were replaced with the noticia-02 and noticia-06 images,
  then published; first_published_at is unchanged. The user will update these later. Build: only
  a.storyblok.com, the site domain, and the skolz.dev.ar footer link remain. CDP on all 19 pages: no CSP
  violations, no broken images. `tsc` exit 0. Video and YouTube rendering are now untested (no content
  uses them).
- 2026-11-30 T9 done (not committed). Imports: every `../` import of code outside `src/routes` now uses
  `#/`; route-local `-components` imports stay relative. The alias is defined once, in tsconfig `paths`
  (`@/*` removed). The `package.json` `imports` entry was removed: Node subpath imports don't resolve
  extensionless/index paths (tsc failed on `#/site` with only that entry). Header: the CSS-only plan was
  dropped, because the JS `lastHovered` state keeps the CSS anchor-positioned highlight in place during
  its fade-out, which CSS can't express without conflicts. Replaced the `isHovering` state + effect with one
  timer ref (`ReturnType<typeof setTimeout>`), and `activeProps` now passes only `styles.active` (Link
  merges className, so `navLink` was duplicated). NewsCard: `export function`, date via
  `Intl.DateTimeFormat("es-AR", { timeZone: "UTC" })` with dots. Footer's unused Link was already fixed
  by the user. Verified: tsc exit 0, Biome clean, build 20 HTML, active link class `navLink active`,
  date `23.09.2026`; CDP mouse test: hover sets lastHovered, it holds 120ms after leaving, clears by
  450ms, and re-entering cancels the clear. Follow-up idea (not done): keyboard focus doesn't move the
  highlight.
- 2026-11-30 T11 done (not committed). The user chose to add tests (replaces the old "no tests"
  constraint). Pinned every `@tanstack/*` package to its installed version (lockfile: no TanStack
  version changes). Moved `@tanstack/react-devtools` and `react-router-devtools` to devDependencies.
  Removed the `package.json` `pnpm` field (pnpm 12 ignores it; `pnpm-workspace.yaml` `allowBuilds` is
  the live setting). Scripts: `typecheck`, `test`. `biome.json`: explicit includes (no dist/index.html,
  .vscode), dropped the redundant CSS overrides, turned off `noUnknownTypeSelector` for `main.css` only
  (false positives on `::view-transition-*(logo)`), and formatted main.css. Vitest 5 with its own
  `vitest.config.ts`; `htmlToDescription` moved to `utils/rich-text.ts` and `getPageItems` to
  `Pagination/page-items.ts` so they're testable; 4 test files / 25 tests (characterization: green on
  the first run). README rewritten. `.cta.json` deleted (I accidentally staged the deletion with
  `git rm --cached` and immediately unstaged it). The `loadEnv` comment was added in vite.config.ts.
  Verified: `pnpm check`, `typecheck`, `test`, and `build` (20 HTML, 19 sitemap URLs) all pass;
  descriptions are unchanged.
- 2026-12-01 T12 done (code not committed). Storyblok (user-approved, via the MCP): folder renamed
  `noticias` → `novedades` (name + slug), so full_slug matches the URL. Created nestable `media_image`
  (image asset), `media_video` (video asset), and `media_youtube` (url, YouTube regex). `news.media` is
  now a Blocks field (max 1, restricted to those three); `youtube_url` and the orphaned `media_type`
  conditions were removed. Migrated all 10 stories (asset → one `media_image` block, dropped the
  youtube_url/media_type keys), each published (10 Deploy Hook builds). Verified against a CDA snapshot:
  title, rich text, and first_published_at are byte-identical; full_slug is `novedades/<slug>`.
  Deleted the unused nestable `Media` component (0 stories used it). Code: `NewsContent`/`NewsMediaBlock`
  types, `NEWS_FOLDER`, list `starts_with: "novedades/"`, detail `by_slugs: "novedades/<slug>"` (no more
  `*/slug`). `resolveNewsMedia(block, fallbackAlt)` switches on the block type and runs in the server fn,
  so loader data carries the resolved `media` (no priority rule, no extension sniffing, no client
  resolve). Verified: check/typecheck/26 tests pass; build 20 HTML, same order; no `_uid`/block data in
  the HTML payload; CDP: 19 pages with no broken images or CSP violations, client navigation works.
- 2026-12-01 T12 types done (not committed). Installed `storyblok@4.27.2` (dev, pinned). Script
  `types:storyblok` = `components pull` + `types generate --strict` for space 290735433490244; the user
  logged in (`storyblok login`). Generated `.storyblok/types/290735433490244/storyblok-components.d.ts`
  (News, MediaImage, MediaVideo, MediaYoutube) + `.storyblok/types/storyblok.d.ts`; the schema snapshot is
  `.storyblok/components/.../components.json` (all to commit; `.storyblok/logs` and `reports` are
  git-ignored). tsconfig alias `#storyblok/components`. Replaced the hand-written `NewsContent`/
  `NewsMediaBlock` (now `NonNullable<News["media"]>[number]`); tests use a full `asset()` helper
  (the generated StoryblokAsset requires fieldtype/id/name/title/focus). Verified: typecheck, 26 tests,
  check, and build pass; HTML output is identical to the previous build apart from render timestamps.
