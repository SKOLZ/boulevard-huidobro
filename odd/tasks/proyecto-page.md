# Proyecto page

## Objective

`/proyecto` renders the project presentation (intro, "Gestión Integral…",
"La Zona", "El Proyecto") inside a card surface, with all copy and images
managed from a single Storyblok story in a `Proyecto` folder.

## Problem

The route is a "Próximamente" placeholder and there is no Storyblok model for
this content.

## Scope

- Storyblok (space 290735433490244): components `project_page` (content type,
  in the `Proyecto` component group) and the generic `text_image`; folder `proyecto`
  restricted to `project_page`; one published story.
- `new/src/services/project/*`, `new/src/routes/_inner-pages/proyecto/*`,
  `new/.storyblok/**` (regenerated types).

## Content model

- `project_page`: `content` (rich text: H2, bold, left/center alignment, images,
  embedded `text_image`).
- `text_image`: `text` (rich text: paragraph + bold) and `image`, shown
  side by side.
- The shared `src/components/RichText` wraps `StoryblokRichText` with default
  paragraph, heading, image and block components; pages only pass overrides.

## Constraints

- Font stays Urbanist (user decision; the design references Gabarito).
- Body: 1rem / 1.5rem line height / 0.04em tracking. Titles: 2rem semibold,
  0.04em tracking, `line-height: normal` (Figma "auto").
- Card: same surface as the news card, 40px padding.
- Spacing: 40px before titles, 20px after; 20px around images (collapsing);
  1lh between paragraphs; 40px gap between text and side image.
- Copy: grammar/spelling fixes only, no rewording.

## Tasks

- [x] T1 — Storyblok components, folder and published story. Route: inline
      (MCP calls, no repo files).
- [x] T2 — Regenerate types, project service, route + CSS module. Route:
      inline (context already loaded in parent).
- [x] T3 — Verify: Biome check, typecheck, tests, production build, visual
      check.

- [x] T4 — User change: replace the nested section/text/image models with one
      rich text field plus the side-image block; static page metadata.

- [x] T5 — User change: replace `dangerouslySetInnerHTML` with
      `StoryblokRichText` here and on the news detail page.

- [x] T6 — User change: extract the shared `RichText` component.

- [x] T7 — User change: move the paragraph, heading and image styles from the
      page into `RichText`; the page keeps only the card surface.

## Checks

`pnpm check`, `pnpm typecheck`, `pnpm test`, `pnpm build` (in `new/`).

## Progress / evidence

- Storyblok: story `proyecto/` (id 249070242105139) migrated and published;
  `project_section`, `project_text` and `project_image` deleted.
- Test-first: `RichText/index.test.ts` RED then GREEN 8/8.
- `pnpm check`, `pnpm typecheck`, `pnpm test` (34/34) and `pnpm build` pass.
- Measured in headless Chromium with the production CSP: all gaps match the
  spec; centered text is 520px wide. Alignment renders as a class instead of
  inline styles, so the CSP logs no violation.
- Story saved from the Storyblok UI on 2026-12-07: the editor wraps images in
  paragraphs, so the `Paragraph` component unwraps them.
- T7: every element on `/proyecto` keeps its position and size at 1280, 700 and
  390px.
- Uncommitted by user preference.

## Next step

None for this feature; header nav overflow on narrow screens is pre-existing.
