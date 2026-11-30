import { describe, expect, it } from "vitest";
import { getPageItems, type PaginationItem } from "./page-items";

function render(items: PaginationItem[]): string {
  return items
    .map((item) => (item.type === "page" ? String(item.page) : "…"))
    .join(" ");
}

describe("getPageItems", () => {
  it("lists every page when there are 7 or fewer", () => {
    expect(render(getPageItems(1, 5))).toBe("1 2 3 4 5");
  });

  it("shows the first pages and the last one near the start", () => {
    expect(render(getPageItems(1, 10))).toBe("1 2 3 4 … 10");
  });

  it("shows neighbours with ellipses on both sides in the middle", () => {
    expect(render(getPageItems(5, 10))).toBe("1 … 4 5 6 … 10");
  });

  it("shows the first page and the last pages near the end", () => {
    expect(render(getPageItems(10, 10))).toBe("1 … 7 8 9 10");
  });

  it("gives each ellipsis a unique key", () => {
    const keys = getPageItems(5, 10)
      .filter((item) => item.type === "ellipsis")
      .map((item) => item.key);

    expect(new Set(keys).size).toBe(keys.length);
  });
});
