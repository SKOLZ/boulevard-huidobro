import { describe, expect, it } from "vitest";
import { getAssetDimensions, getImageUrl } from "./image";

describe("getAssetDimensions", () => {
  it("reads the size from the asset URL", () => {
    expect(
      getAssetDimensions(
        "https://a.storyblok.com/f/123/1200x800/abc/photo.jpg",
      ),
    ).toEqual({ width: 1200, height: 800 });
  });

  it("returns null when the URL has no size", () => {
    expect(
      getAssetDimensions("https://a.storyblok.com/f/123/abc/photo.jpg"),
    ).toBeNull();
  });
});

describe("getImageUrl", () => {
  const src = "https://a.storyblok.com/f/123/abc/photo.jpg";

  it("resizes keeping the aspect ratio when no height is given", () => {
    expect(getImageUrl(src, 600)).toBe(
      `${src}/m/600x0/filters:quality(75):format(webp)`,
    );
  });

  it("smart-crops when a height is given", () => {
    expect(getImageUrl(src, 640, 360)).toBe(
      `${src}/m/640x360/smart/filters:quality(75):format(webp)`,
    );
  });
});
