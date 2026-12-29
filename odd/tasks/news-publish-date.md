# Feature: News publish date override

## Objective

Let editors set an optional `publish_date` on news stories that overrides Storyblok's `first_published_at`. When it is empty on publish, fill it automatically so the news list can sort by it.

## Why

Editors sometimes need to back-date or adjust a news date. The news list is paged by the Content Delivery API (`per_page` + `page`), so sorting must happen in the API, and every news story needs a `publish_date` value.

## Scope and constraints

- Site is static on Cloudflare Pages; content changes rebuild through a Deploy Hook.
- Storyblok space is on the free Starter plan: no webhook secrets. The endpoint is authenticated with a secret token in the webhook URL query string.
- No commits (standing user rule). Minimal code comments.

## Decisions

- A Pages Function `functions/api/storyblok-webhook.ts` receives every Storyblok webhook and owns the rebuild: Storyblok no longer calls the Deploy Hook directly (user decision, 2026-12-19).
- On `published` for a news story with an empty `publish_date`: write `publish_date` from `first_published_at` through the Management API and publish again, without triggering a build. The second `published` webhook finds the field filled and triggers the single build.
- Any other webhook triggers the Deploy Hook.
- Storyblok Date/time values are UTC strings `YYYY-MM-DD HH:MM`.
- Env (runtime secrets): `STORYBLOK_WEBHOOK_TOKEN`, `STORYBLOK_MANAGEMENT_TOKEN`, `PAGES_DEPLOY_HOOK_URL`. `STORYBLOK_REGION` already exists.

## Tasks

- [x] T1: Webhook handler (test-first) + Pages Function + README. Route: delegated direct (one writer). Trigger: 2+ non-trivial files. Evidence: RED (module missing) → GREEN, `pnpm test` 96/96 (27 new), `pnpm typecheck` and `pnpm check` clean; parent re-ran `pnpm test`. RDD off (global), no review. cn region not mapped (build still runs).
- [x] T2: Storyblok: `publish_date` Date/time field added to `news` (pos 3, optional) via MCP. Types: CLI not logged in, so `publish_date?: string` was added to the generated `.d.ts` by hand; `components.json` still needs `pnpm types:storyblok` after `storyblok login`.
- [x] T3: `src/utils/storyblok-date.ts` (to/from Storyblok date, test-first: RED module missing → GREEN). News service reads `publish_date` (fallback `first_published_at`) and sorts by `content.publish_date:desc,first_published_at:desc` (minute-precision ties). Webhook handler reuses the util. Route: inline (small, understood).
- [x] T4: Backfilled 7 published stories from `first_published_at` and republished (user OK). `noticia-01` (unpublished) skipped: MCP returned its rich text apparently truncated, so a full-content PUT could lose text. The webhook fills it on publish.
- [ ] T5: Dashboard setup: Pages env vars, Storyblok webhook pointing to the function (user).
- [x] T6: Verify: `pnpm test` 99/99, `pnpm typecheck` clean, `pnpm check` clean, `pnpm build` ok. Built pages order: Depto 2, Depto 1 | Avance deck, Obra 3, Obra 2 | Obra 1, Presentación. In the local (draft) build, `noticia-01` without a date sorts first (missing values come first in desc).
- [x] T7: Tried ordering in code (load all news, resolve `publish_date` or `first_published_at`) and reverted it the same day. User decision, 2026-12-29: do not fetch all news together; keep the paged API sort by `publish_date` and let the webhook fill empty dates.
- [x] T8: Keep the webhook function (user decision, 2026-12-29). T5 is required for the live order to be right.

## Acceptance criteria

- Requests without the right token get 401 and do nothing.
- Publishing a news story with an empty date fills it and causes exactly one build.
- Publishing anything else, or a news story with a date, causes exactly one build.
- News list order and card dates use `publish_date`.

## Progress

- 2026-12-19: Plan agreed. Forecast ~300 authored lines.
- 2026-12-19: T1 done. Space has 8 news stories (7 published, `noticia-01` unpublished, none with unpublished changes). Waiting for user OK on T2 + T4 (remote Storyblok changes). `src/services/news/index.ts` has unrelated uncommitted user edits; T3 must keep them.
