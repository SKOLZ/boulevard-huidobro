import { afterEach, describe, expect, it, vi } from "vitest";
import { findYoutubeThumbnail } from "./youtube";

const url = (size: string) => `https://i.ytimg.com/vi_webp/abc/${size}.webp`;

function stubAvailable(...available: string[]) {
  vi.stubGlobal("fetch", async (input: string) => ({
    ok: available.some((size) => input === url(size)),
  }));
}

afterEach(() => vi.unstubAllGlobals());

describe("findYoutubeThumbnail", () => {
  it("prefers the largest size", async () => {
    stubAvailable("maxresdefault", "sddefault");
    expect(await findYoutubeThumbnail("abc")).toBe(url("maxresdefault"));
  });

  it("falls back to the next size when the largest is missing", async () => {
    stubAvailable("sddefault");
    expect(await findYoutubeThumbnail("abc")).toBe(url("sddefault"));
  });

  it("returns undefined when no larger size exists", async () => {
    stubAvailable();
    expect(await findYoutubeThumbnail("abc")).toBeUndefined();
  });

  it("does not fail when YouTube can't be reached", async () => {
    vi.stubGlobal("fetch", async () => {
      throw new TypeError("fetch failed");
    });
    expect(await findYoutubeThumbnail("abc")).toBeUndefined();
  });
});
