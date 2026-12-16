import { describe, expect, it } from "vitest";
import { getPageOfIndex, getPagesToLoad } from "./pages";

describe("getPageOfIndex", () => {
  it.each([
    [0, 1],
    [5, 1],
    [6, 2],
    [12, 3],
  ])("maps item %i to page %i", (index, page) => {
    expect(getPageOfIndex(index)).toBe(page);
  });
});

describe("getPagesToLoad", () => {
  it("only needs the current page away from its edges", () => {
    expect(getPagesToLoad(3, 13)).toEqual([1]);
  });

  it("adds the next page one item before the last", () => {
    expect(getPagesToLoad(4, 13)).toEqual([1, 2]);
  });

  it("adds the next page when starting on the last item", () => {
    expect(getPagesToLoad(5, 13)).toEqual([1, 2]);
  });

  it("adds the previous page one item after the first", () => {
    expect(getPagesToLoad(7, 18)).toEqual([1, 2]);
    expect(getPagesToLoad(8, 18)).toEqual([2]);
  });

  it("covers both neighbours of a short last page", () => {
    expect(getPagesToLoad(12, 13)).toEqual([2, 3]);
  });

  it("stays within the first and last item", () => {
    expect(getPagesToLoad(0, 1)).toEqual([1]);
    expect(getPagesToLoad(5, 6)).toEqual([1]);
  });
});
