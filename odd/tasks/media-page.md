# Media page

## Objective

`/media` shows the images, videos and YouTube videos of one Storyblok page in a
paginated grid, and opens any of them in a modal that browses the whole gallery.

## Problem

The route is a "Próximamente" placeholder and there is no Storyblok model for
this content.

## Scope

- Storyblok (space 290735433490244): content type `media_page`, `media` folder,
  one published start page.
- `new/src/services/media/*`, `new/src/routes/_inner-pages/media/*`,
  `new/.storyblok/**`.
- Shared with news: `Pagination` moves to `_inner-pages/-components`, the media
  block types and resolver become generic, `play-icon.svg` moves to
  `src/assets/icons`.

## Content model

- `media_page`: `items` (blocks: `media_image`, `media_video`, `media_youtube`),
  in display order. User decision: one page with a list, not one story per item.

## Constraints

- No library for the grid, the modal or the YouTube player.
- Grid: 6 items per page, 3 x 2 tiles of 300px, 20px gap, media shown as cover.
  Fewer columns on narrow viewports.
- Videos and YouTube videos show the same play icon as news.
- Modal: close X at the top right, previous and next arrows at the sides.
- Browsing continues across pages. The next page is requested when the current
  item is one away from the last loaded one; the same applies backwards.
- Closing the modal on an item from another page navigates to that page.
- Delivery: no commits unless the user asks.

## Tasks

- [x] T1 — Storyblok component, folder, published page and types. Route: inline
      (API calls and generated files).
- [x] T2 — Share pagination, media resolver and play icon with news. Route:
      delegated (2+ non-trivial files).
- [x] T3 — Media service, page math with tests, routes, grid and modal. Route:
      delegated, same writer as T2.
- [x] T4 — Verify: Biome check, typecheck, tests, production build, browser.

## Evidence

- T1: `pnpm types:storyblok` failed at the pull step (CLI token not authorized).
  The component JSON was added from the API response and the types came from
  `storyblok types generate`.
- The page is seeded with 13 existing assets as placeholder content. The space
  has no uploaded video file yet.
- T3: page math tests observed RED (missing module), then GREEN.
- T4: Biome check, typecheck and 62 tests pass; the build prerenders 23 pages.
  Headless Chromium on the production build: 300px tiles with 20px gaps, one
  request for page 2 fired at item 5, forward and backward browsing, X, Esc,
  retry after a failed request, and all 12 images loading. YouTube opens in the
  modal. Uploaded video was checked with an injected test clip only.
- Two 404 console errors in the first browser run did not reproduce when walking
  all 13 items.
- Follow-up: the Imagen and Video blocks got Storyblok preview templates (image
  thumbnail, video file name). Both compile with Squirrelly 8 locally; not seen in
  the Storyblok editor.
- Follow-up (user request): tiles scale to 1.03 on hover, a view transition
  morphs the image or video between tile and lightbox, and the lightbox is light
  (white at 0.85 opacity). Only the full lightbox image is drawn during the
  morph, because cross-fading it with the square crop ghosted. The background
  blur was dropped because Chromium snaps it on and off during the fade.
  Verified in Chromium at 0.1x speed: open, X, Esc, focus return, cross-page
  close, YouTube without morph, and reduced motion without a transition.
- Follow-up (user request): `morph()` was replaced by React 19.3
  `<ViewTransition>` share boundaries named `media-<uid>`. The open tile drops
  its boundary so only one name is mounted at a time, and the arrows update the
  gallery's open index without a transition. Chromium confirmed the lightbox
  types reach the document transition, router navigations still run only their
  own `inner` transition, and focus returns to the tile. On a slow connection
  React waits about half a second for the large image and then morphs into an
  empty box, the same as the old 400ms timeout.
- Follow-up (user request): lightbox images sit in a frame sized from the asset's
  URL dimensions, with the tile's cached image (`image-set` 1x/2x) as a cover
  background until the large image loads. The morph wraps the frame. With large
  images delayed 1.5s in Chromium, the morph shows the placeholder in the final
  box, and no extra network request happens at 1x or 2x density. Assets without
  dimensions in their URL (the old `noticia-*` files) start square and reshape
  on load.
- Follow-up (user decision): closing the lightbox has no animation. Every
  morph back into the square tile felt broken: the default one, a
  shrink-then-trim version and a progressive-crop version. Close is now a plain
  state update. Only opening uses the `lightbox` transition type, and the
  dialog has no exit animation. In Chromium, closing with Esc or the X starts
  no view transition, and focus returns to the tile.
- Follow-up (user request): `LargeImagePreloader` renders the current page's
  large images in a hidden container at low fetch priority, without waiting for
  the page to load (the first version did, and `load` only fired after about 8s).
  It shares `LargeImage` with the lightbox so both pick the same file. In
  Chromium at ~4 Mbps (median of 7 loads), page 1's 5 large images (about 600
  KB) are ready at 2.4s instead of 9.3s, and the tiles at 1.2s instead of 0.9s.
  Opening makes no new download and shows no placeholder. Paginating preloads
  the new page.
- Follow-up (user request): tile images load eagerly at high fetch priority, ahead
  of the low-priority large ones. Same test: tiles are back to 0.9s and the large
  images still finish at 2.5s.
- Fix: with reduced motion, the lightbox morph and overlay fade now last 1ms
  (checked in Chromium with the setting on and off).
- Decision: `useMediaPages` stays, because the gallery is expected to grow.
- Known, outside this feature: the header nav overflows horizontally on narrow
  viewports (563px wide at a 390px viewport) on every page checked.
