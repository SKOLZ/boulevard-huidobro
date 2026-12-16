import { MEDIA_PER_PAGE } from "./constants";

const LOOKAHEAD = 2;

export function getPageOfIndex(index: number): number {
  return Math.floor(index / MEDIA_PER_PAGE) + 1;
}

export function getPagesToLoad(index: number, totalItems: number): number[] {
  const first = getPageOfIndex(Math.max(index - LOOKAHEAD, 0));
  const last = getPageOfIndex(Math.min(index + LOOKAHEAD, totalItems - 1));
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}
