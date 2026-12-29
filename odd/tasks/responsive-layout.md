# Responsive layout

**Objective:** the whole site works from 320px up, with a single `40rem` breakpoint and a drawer menu below it.

**Scope:** `new/src` styles and Header. No content, data or desktop redesign.
**Constraints:** no commits unless asked. No runnable RED test for CSS, so checks are browser measurements plus typecheck, lint, tests and build.
**Route:** inline (evidence already in the parent context).

- [x] T1 Drawer menu under 40rem; inline navbar that fits from 40rem up
- [x] T2 Move every viewport breakpoint to 40rem
- [x] T3 Mobile spacing and sizing on all pages
- [x] T4 Verify at 320, 375, 639, 640, 800 and 1280px

**Acceptance:** no horizontal overflow at any width; drawer opens, closes (button, Esc, outside, link) and works without JS on the 404 page.

**Evidence:** headless Chromium against the dev server at all six widths: no overflow; every drawer close path passes, and it opens with JS disabled. Biome, tsc, 99 tests and the production build pass. Uncommitted.
**Not verified:** Safari, Firefox, real phones. The Turnstile widget did not render headless; it is 300px wide, so it exceeds the form on screens under about 366px.
