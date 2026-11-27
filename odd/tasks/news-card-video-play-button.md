# News card video play button

## Objective

News cards show a large, custom play control over the video thumbnail. YouTube
and internal video cards both start playback in place, with sound, after the
visitor activates the control. Image cards and the news detail page keep their
current behavior.

## Problem

`NewsCard` renders `NewsMediaPreview` inside a whole-card `<Link>`. YouTube cards
use the stock `react-lite-youtube-embed` pill button, and internal videos render
native controls directly, so there is no consistent preview + play affordance
and interactions compete with the card navigation.

## Why

The user wants a single, clearly interactive video affordance in the list, with
the site's own iconography, and wants the card to feel clickable without losing
inline playback.

## Scope

- `new/src/routes/_inner-pages/novedades/-components/NewsMediaPreview`
- `new/src/routes/_inner-pages/novedades/-components/NewsList/-components/NewsCard`

The detail page (`$slug.tsx`) intentionally uses the same preview + play
control; there is no variant flag. No CMS/schema changes.

## Constraints

- The play icon is an SVG filled circle with a rounded play triangle cut out of
  it. Its paint comes from `currentColor`; the initial color is `--neutral-0`.
- Hovering anywhere over the video preview or focus-visible on the play control
  scales the icon to `1.1` (hover only on fine pointers; reduced motion removes
  the transition and hover scale).
- Internal videos have no thumbnail field in the news schema; the card uses the
  video's first frame (`preload="metadata"` + `#t=0.001`) as the poster.
- Clicking play must not navigate through the card link.
- The play control must not be nested inside the card anchor (interactive
  content inside `<a>` is invalid HTML), so the card uses a stretched title link
  and raises the media area above it for playable media.
- Autoplay must only run after the explicit play activation, with sound.
- There is no `interactive`/`autoplay` flag: every `NewsMediaPreview` call site
  uses the same poster + play-control + click-to-play behavior.

## Tasks

- [x] T1 — Add the play icon SVG asset and the `NewsMediaPreview` CSS module
      (thumbnail shell, full-size play control, masked icon, hover/focus scale).
- [x] T2 — Extend `NewsMediaPreview` with an opt-in interactive mode: custom
      YouTube button via `playerClass` + `hideButtonOnActivate`, and an internal
      video preview that calls `play()` from the click handler and shows native
      controls afterward.
- [x] T3 — Restructure `NewsCard`: replace the whole-card anchor with a title
      link + stretched overlay, raise playable media above the overlay, and pass
      the interactive flag.
- [x] T4 — Verify and record evidence: scoped Biome check, `tsc --noEmit`
      (known pre-existing Footer error only), production build.
- [x] T5 — Drop the `interactive` prop per user decision. Every call site,
      including the detail page, now uses the same preview + play control;
      rename `CardVideo` to `VideoPreview`.

## Authorized scope

- Card list behavior only.
- No detail-page behavior change.
- No new dependencies.

## Acceptance criteria

- A YouTube card shows its thumbnail with the custom circular play icon.
- An internal video card shows the first frame with the same play icon.
- Activating play loads the player and starts playback with sound.
- The icon renders as a SVG circle with a rounded triangle hole, painted with
  `currentColor`, defaulting to `--neutral-0`.
- Hovering the video area (fine pointer) or focusing the play control with
  `:focus-visible` scales the icon to `1.1`.
- Clicking any non-media part of the card still navigates to the story.
- Image cards render as before. The detail page now uses the same preview +
  play control for video and YouTube, with no prop to opt in or out.
- The component exposes `media`, `title`, and `lazy` only; no
  `interactive`/`autoplay` boolean.

## Checks

- `pnpm exec biome check src/routes/_inner-pages/novedades`
- `pnpm exec tsc --noEmit` (only the pre-existing `Footer/index.tsx` unused
  `Link` error is acceptable)
- `pnpm build`

## Route and delivery

- Route: delegated direct, one writer for the initial 5-file change; the
  follow-up prop removal was an inline mechanical edit.
- Estimated authored change: ~180 lines, under the 400-line work-unit budget.
- Delivery strategy: `ask-on-risk` (default). No commit is created until the
  user explicitly asks after review.

## Progress

- 2026-11-16: Explored card, media preview, resolver, tokens, and the
  `react-lite-youtube-embed` v3.7.0 API. Chose the lite embed `playerClass` +
  `hideButtonOnActivate` route to preserve its default post-click autoplay with
  sound, and a single `<video>` element for internal playback.
- 2026-11-16: Implemented T1–T3. `NewsMediaPreview` gained an opt-in
  `interactive` mode; `NewsCard` now uses a title anchor with a stretched
  `::after` overlay and raises playable media above it. Detail page untouched.
- 2026-11-16: Verified T4. Changes are left in the working tree for the user's
  review; no commit was created.
- 2026-11-16: Dropped the `interactive` prop per user decision. All call sites,
  including the detail page, now use the preview + play control. Renamed
  `CardVideo` to `VideoPreview`. Re-ran the scoped checks and build.

## Verification evidence

- `pnpm exec biome check src/routes/_inner-pages/novedades` — checked 11 files,
  no diagnostics. The two pre-existing format errors and two
  descending-specificity warnings are gone. Re-ran after dropping the prop.
- `pnpm exec tsc --noEmit` — only the pre-existing
  `src/components/Footer/index.tsx(1,1): error TS6133` remains. Re-ran after
  dropping the prop.
- `pnpm build` — client 252 modules, SSR 165 modules, prerender 20/20 pages, no
  errors. After dropping the prop, the prerendered detail pages
  (`noticia-03`, `noticia-07`) now contain the first-frame `video` preview and
  `aria-label="Play ..."`; list pages keep the `mediaPlayable` class.
- Independent `gentle-ai-verify` read-only review — PASS, no blockers. Library
  v3.7.0 confirmed to emit `autoplay=1` without a mute parameter when no
  `autoplay`/`muted` props are passed.

## Residual risk

- No YouTube story currently exists in the CMS content, so that branch was
  type/build-verified and library-source-verified, not runtime-rendered.
- No browser session exercised hover, focus-visible, reduced motion, or actual
  playback. Those paths are CSS/JS logic verified structurally.
- The internal video preview depends on the browser painting the first frame
  with `preload="metadata"` + `#t=0.001`; a real poster field would be the
  durable fix once the news schema gains one.
- The detail page now intentionally uses the preview + play control instead of
  native controls; this is a behavior change accepted by the user.

## Next step

- User reviews the working tree. Commit only on explicit request; push/PR
  remain the user's decision.

## Commit

- Pending user review. No commit created.
