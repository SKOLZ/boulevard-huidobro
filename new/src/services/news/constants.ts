export const NEWS_TYPE = "news";
export const NEWS_FOLDER = "novedades";
export const PER_PAGE = 3;

// CSS clamps the card excerpt to seven lines; this only bounds the payload.
export const EXCERPT_MAX_LENGTH = 900;
export const DESCRIPTION_MAX_LENGTH = 160;

// The hero media takes half of the article, or its full width once the hero
// stacks (802px = 640px article content + page and surface gutters).
export const DETAIL_IMAGE = {
  widths: [400, 600, 900, 1200],
  sizes:
    "(width < 40rem) calc(100vw - 66px), (max-width: 802px) calc(100vw - 162px), 400px",
};
