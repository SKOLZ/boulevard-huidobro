# Feature: Simplify Storyblok integration (no visual editor)

## Objective

Remove the Storyblok React SDK (`@storyblok/react`) and the component registry so the integration is: fetch JSON from the Content Delivery API, then render with local React components. Keep the Cloudflare purge webhook.

## Problem / Why

- `storyblokComponents` exists only to support `<StoryblokComponent>` and the visual editor. Neither is used.
- `storyblokInit` runs twice (client + server) just to register that registry.
- The user wants the simplest possible integration: call the endpoint, get JSON, handle all visualization locally.

## Scope

In scope:
- Remove `@storyblok/react` dependency.
- Replace SDK fetch with plain `fetch()` against the Content Delivery API (region-aware base URLs).
- Define minimal local story types.
- Render rich text with `@storyblok/richtext` (`storyToHtml`) instead of SDK components.
- Replace `<StoryblokComponent blok={...} />` in `novedades/$slug.tsx` with a direct `<News />` import.
- Remove the `storyblokComponents` registry and the client-side `storyblokInit` side-effect import in `router.tsx`.

Out of scope (do not touch):
- `src/routes/api/storyblok-webhook.ts` — keep as-is.
- `src/integrations/cloudflare/*` — keep as-is.
- `src/integrations/storyblok/tags.ts` — keep as-is (re-export of cloudflare cache helpers).
- Route loaders, cache headers, head metadata — keep behavior identical.
- Existing page/news component markup — keep visual output the same.

## Constraints

- Server-only Storyblok token (`STORYBLOK_TOKEN`), never in the client bundle.
- Region from `STORYBLOK_REGION` (eu default), validated against known regions.
- 404 from the API → `null` (callers turn into `notFound()`), any other error propagates.
- `resolve_relations: "story"` must stay on all story fetches.
- News list keeps `per_page: 100` + the existing total-vs-returned guard.
- Cache tags and `Cache-Control` behavior must be unchanged.
- Webhook must be untouched.

## Tasks

- [x] T1: Add `@storyblok/richtext`, remove `@storyblok/react` from `new/package.json`; install.
- [x] T2: Create `new/src/integrations/storyblok/api.ts` — plain-fetch CDA client (region base URLs, token/region env validation, `getStoryByFullSlug`, `getStories`, local `StoryblokStory` type, 404→null).
- [x] T3: Delete `new/src/integrations/storyblok/client.ts` and `new/src/integrations/storyblok/components.ts`; remove `import "./integrations/storyblok/client"` from `new/src/router.tsx`.
- [x] T4: Rewrite `new/src/storyblok/fetch-story.ts` to use the new api (folded into api.ts); update `new/src/storyblok/page/query.ts` and `new/src/storyblok/news/query.ts` to use local types + new api.
- [x] T5: Add rich-text helper using `@storyblok/richtext` `renderRichText` (actual export; wrapped as local `storyToHtml`); update `Page.tsx`, `News.tsx`, `excerpt.ts` to use it (no SDK imports).
- [x] T6: Update `new/src/routes/_inner-pages/novedades/$slug.tsx` to import `News` directly and render `<News blok={story.content} />`.
- [ ] T7: Verify (typecheck/build). **No commit, no tests** — user constraint 2026-10-13.

## Acceptance criteria

- No `@storyblok/react` imports remain anywhere in `new/src`.
- `storyblokComponents` / `components.ts` / client-side `storyblokInit` are gone.
- `pnpm build` (vite build) succeeds.
- Webhook file is byte-identical (or only comments touched — prefer byte-identical).
- Page/news visual output is unchanged (same fields rendered the same way).

## Route declaration

All tasks: delegated direct (writer). Trigger: 2+ non-trivial files, multi-file refactor.

## Progress

- 2026-10-13: Exploration complete; feature doc created.
- 2026-10-13: T1–T6 implemented by writer. `pnpm build` green. `tsc --noEmit` has one pre-existing unrelated error (`Footer/index.tsx` unused `Link`). Zero `@storyblok/react` imports remain. Webhook/tags/cloudflare untouched.
- 2026-10-13: User constraint — do not commit, do not add tests. Changes remain uncommitted on `tss`.
- 2026-10-13: Further simplification per user — deleted `src/storyblok/news/News.tsx`; its rendering logic (youtube/video/image media + RichText body) is now inline in `src/routes/_inner-pages/novedades/$slug.tsx`. Only consumer was that route. `pnpm build` green; only pre-existing Footer tsc error remains.
- 2026-10-19: Content model clarified by user — pages are defined in the project; Storyblok only supplies content (the news pattern). The section routes (`contacto`, `media`, `proyecto`, `ubicacion`) no longer fetch Storyblok at all: restored to their pre-integration placeholder state (`Próximamente`, no loader/headers/head). Deleted `new/src/storyblok/page/` (`query.ts`, `route-helpers.ts`) — no consumers left. `layout.tsx` notFound comment trimmed to news-only. `pnpm build` + biome green; only pre-existing Footer tsc error remains.
- 2026-10-20: Rich text and news query simplified per user feedback. Deleted `new/src/storyblok/rich-text.tsx` (`storyToHtml` alias + `RichText` wrapper + defensive try/catch were dead weight: `renderRichText` accepts null/undefined and never throws). `$slug.tsx` now renders `renderRichText(blok.content)` directly; `excerpt.ts` takes the library's `StoryblokRichTextInput` type instead of `unknown` + `Parameters<typeof>` casts. `news/query.ts` now projects Storyblok stories directly to `NewsStory` (`id`, `slug`, `title`, `excerpt`, `publishedAt`, `content`), dropped the unused `fullSlug`, and tag building lives in one exported `newsCacheTags()` shared by the RPC response and route headers. Build/lint/format green (only pre-existing Footer + main.css biome issues).
- 2026-10-20: Flattened the news model per user. Both `fetchNewsStories` and `fetchNewsStory` now return exactly `{ id, publishedAt, slug, title, content, media, youtube_url }` — story-level `id`/`publishedAt`/`slug`, and the component fields flattened (title is the field value with no `story.name` fallback; `content` is the richtext doc, `media`/`youtube_url` are top-level). `richTextExcerpt` moved from `src/storyblok/news/excerpt.ts` to `src/utils/rich-text.ts`; excerpts are now derived at render time (novelty cards + detail `<meta>`) instead of being part of the payload. `NewsCard` takes `excerpt` as a prop. Build/lint/format green; only pre-existing Footer tsc error remains.
- 2026-10-31: Replaced the raw YouTube iframe with `react-lite-youtube-embed` (v3.7.0, new runtime dep). The detail page still extracts the ID from `youtube_url` with `parseYoutubeId` and renders `<LiteYouTubeEmbed id title />`, importing `react-lite-youtube-embed/dist/LiteYouTubeEmbed.css`; the poster/thumbnail loads instead of the ~500KB iframe until the user clicks, with no YouTube cookies by default. Non-YouTube media (image/video) path unchanged. `pnpm add` re-resolved `@tanstack/devtools-vite` in the lockfile (package.json otherwise untouched). Build/lint/tsc green; only pre-existing Footer tsc error remains.
- 2026-10-31: Normalized the news module layout: `query.ts` renamed to `index.ts` (server functions + `newsCacheTags`), and `NewsMedia`/`NewsFields`/`NewsStory` moved to `types.ts`. Consumers import the functions from `.../storyblok/news` and the types from `.../storyblok/news/types`; no behavior changed. Build/lint/tsc green; only pre-existing Footer tsc error remains.
- 2026-10-31: News cards now show a media preview beside the excerpt. One priority rule lives in `resolveNewsMedia` (`src/utils/media.ts`): `youtube_url` wins over `media`, and inside `media` a video (`mp4/webm/mov/m4v`) wins over an image. The new shared `(components)/NewsMediaPreview` renders the three kinds and owns the `react-lite-youtube-embed` CSS import; the detail page uses the same resolver/component, so card and detail agree. `NewsCard.module.css` places the preview in a 240px column beside the text, stacked below 640px; card media is lazy (lite embed `lazyLoad`, image `loading="lazy"`). Build/lint/tsc green; only pre-existing Footer tsc error remains.
- 2026-10-31: `fetchNewsStories` is now paginated at the endpoint boundary: input `{ page }`, output `{ news, hasNext }`, 5 stories per page. `getAllStories` was removed (YAGNI — its only consumer was the list); the detail keeps its one-story-by-slug fetch. `hasNext` is `page * PER_PAGE < total`, with `total` read from the CDA's **`total` response header** (the JSON body only has `stories/cv/rels/links`; `per-page` header confirms the page size). No probe request and no 429 retry: the real flow makes 1 CDA request per page view behind the edge cache. The list route reads `?page=N` via a zod `validateSearch` + `loaderDeps` and renders prev/next links. Also fixed the old dead `total` guard that silently capped the list at 100. Verified against the real CDA through `getStories`: pages 1/2/3 → 5 stories/total 10/hasNext true, then 5/10/false, then 0/10/false (exactly 2 pages today). Build/lint/tsc green; only pre-existing Footer tsc error remains.
- 2026-10-31: Migrated to Storyblok's official client. Added `storyblok-js-client@7.8.1`; `src/integrations/storyblok/client.ts` exposes `getStoryblokClient()`, which reads env per call (Workers inject it per request), validates `STORYBLOK_REGION` against `eu/us/ca/ap/cn`, and returns a `Storyblok` client with `accessToken` + `region` — the SDK builds the region URL, sets token/version, exposes `total`/`perPage` from headers, and retries 429s internally. Deleted the hand-rolled `api.ts` (base-URL map, query building, header parsing). Layout is now client + one service per model: `src/services/news/{index.ts,types.ts}` with the two endpoints (`fetchNewsStories` paginated, `fetchNewsStory` by slug). Detail maps the SDK's 404 rejection (`error.status === 404`) to `null`. Dropped the old blanket `resolve_relations=story` (the news schema has no story relations). `import "@tanstack/react-start/server-only"` keeps the client module out of the browser bundle. Verified against the real API through the new client: pages 1/2/3 → 5/10/true, 5/10/false, 0/10/false; `noticias/noticia-10` resolves; a missing slug rejects with status 404. Build/lint/tsc green; only pre-existing Footer tsc error remains.
- 2026-11-01: `getStoryblokClient()` is now a lazy per-isolate singleton. Env is still read on every call (module-scope reads are undefined on Workers), but the `Storyblok` instance is cached in a module variable keyed by `region:token` and reused across requests in the same isolate, rebuilding only when the config changes. This keeps the SDK's throttle/queue state instead of constructing a client per request. Verified: repeated calls return the same instance, and changing `STORYBLOK_REGION` rebuilds it. Build/lint/tsc green; only pre-existing Footer tsc error remains.

## Notes from implementation

- `@storyblok/richtext` exports `renderRichText(doc): string` (no `storyToHtml` in any published version). Local wrapper keeps the spec's naming intent.
- TanStack Start `ValidateSerializable` rejects `Record<string, unknown>` on server-fn return types; `Record<string, any>` (what the old SDK types were) is accepted. `Page.body` / `NewsStory.content` use that with a documented biome-ignore.
- `pnpm add` re-resolved `latest`-ranged TanStack deps in the lockfile (react-query, router, react-start patch bumps). package.json ranges unchanged.
- 2026-11-01: `client.ts` simplified per user. No custom types: module-scope `let client: Storyblok | undefined`, lazily created inside `getStoryblokClient()` and returned on later calls. At the top of the function both `STORYBLOK_TOKEN` and `STORYBLOK_REGION` are required (no default, no content validation — the `eu/us/ca/ap/cn` allowlist is gone); missing either throws. Consequence: the first call fixes the client's config for the isolate's lifetime (no rebuild on env change), which the user accepted. Build/lint green. No commit (2026-10-13 constraint).
- 2026-11-01: Added `STORYBLOK_REGION: "eu"` under `vars` in `new/wrangler.jsonc`. The Worker had no vars at all, so requiring the variable without the old `?? "eu"` fallback would have broken production. Region is public config, not a secret; the token stays a secret. `pnpm build` + `wrangler deploy --dry-run` confirm `env.STORYBLOK_REGION ("eu") Environment Variable`.
