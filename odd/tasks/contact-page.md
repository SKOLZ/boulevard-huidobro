# Feature: Contact page

## Objective

Build `/contacto` in `new/` so it works like the solo-loft-website contact page: name, email and phone, Cloudflare Turnstile, delivery through HeroTofu.

## Why

The page is a "Próximamente" placeholder. The site is static on Cloudflare Pages, so Vercel BotID is not available and the Turnstile secret needs a server-side home.

## Scope and constraints

- Fields: name, email, phone (optional), message (added 2026-12-08 at the user's request). No property selector.
- Styling follows solo-loft structure and measurements, mapped to this site's light palette. The user will tweak it later.
- No commits (standing user rule). Minimal code comments.
- `style-src` allows `'unsafe-inline'` for `react-hot-toast` (user decision).

## Decisions

- `functions/api/contact.ts` (Pages Function) is the production endpoint. The logic lives in `src/services/contact/handler.ts`, takes a `Request` and returns a `Response`.
- A TanStack server route at `/api/contact` calls the same handler so the form works in `pnpm dev`. It does not exist in the static output.
- Spam protection: Turnstile verified server-side, honeypot field, server-side schema validation. Rate limiting and Bot Fight Mode are dashboard settings, documented in the README.
- Results show as toasts with `react-hot-toast`, as in solo loft. The `<Toaster>` lives in `__root.tsx`.
- Env: `VITE_TURNSTILE_SITE_KEY` (build), `TURNSTILE_SECRET_KEY` and `HEROTOFU_API_URL` (runtime secrets).

## Tasks

Route: delegated direct (one writer). Trigger: 2+ non-trivial files.

- [x] T1: Shared schema and request handler, test-first (`pnpm test`).
- [x] T2: Pages Function, dev server route, env wiring, CSP.
- [x] T3: Contact form UI and page.
- [x] T4: README (env vars, deploy, dashboard settings).
- [x] T5: Verify: `pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build` and browser check.
- [ ] T6: Verify the function in the real Pages runtime (first Cloudflare deploy).

## Acceptance criteria

- A valid submission with a valid token reaches HeroTofu once; invalid tokens, invalid data and honeypot hits never do.
- A second submission works without reloading the page (the Turnstile token is single use).
- No secret or HeroTofu URL in `dist/client`.
- No CSP violations on `/contacto` with the production headers.

## Progress

Forecast: about 450 authored lines. Delivery strategy: single-pr (the user makes all commits).

- T1: RED 16 failed against a stub handler; GREEN 50 passed.
- T5: check, typecheck and build clean; no secrets in `dist/client`. Chromium against the build with the production CSP and Turnstile test keys: two submissions in a row reached a local sink, a failing secret returned 403 and kept the values, no CSP violations.
- T6 pending: `wrangler pages dev` could not run locally (blocked workerd/esbuild build scripts). The function was bundled with Vite and run in Node instead.
- Added `classnames` to `new/package.json`: it was declared only in the repo root, which a Pages build rooted at `new` does not install.
- Next step: the user sets the environment variables and deploys.
