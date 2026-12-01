import { describe, expect, it } from "vitest";
import type { MediaImage } from "#storyblok/components";
import { getNewsShareImage, resolveNewsMedia } from "./media";

function asset(
  filename: string,
  alt: string | null = null,
): MediaImage["image"] {
  return {
    filename,
    alt,
    fieldtype: "asset",
    id: 1,
    name: "",
    title: null,
    focus: null,
  };
}

const IMAGE = "https://a.storyblok.com/f/1/abc/photo.jpg";
const VIDEO = "https://a.storyblok.com/f/1/abc/clip.mp4";

describe("resolveNewsMedia", () => {
  it("resolves an image block, using the asset alt text", () => {
    expect(
      resolveNewsMedia(
        {
          _uid: "1",
          component: "media_image",
          image: asset(IMAGE, "Photo"),
        },
        "Title",
      ),
    ).toEqual({ kind: "image", src: IMAGE, alt: "Photo" });
  });

  it("falls back to the given alt text when the asset has none", () => {
    expect(
      resolveNewsMedia(
        { _uid: "1", component: "media_image", image: asset(IMAGE) },
        "Title",
      ),
    ).toEqual({ kind: "image", src: IMAGE, alt: "Title" });
  });

  it("resolves a video block", () => {
    expect(
      resolveNewsMedia(
        { _uid: "1", component: "media_video", video: asset(VIDEO) },
        "",
      ),
    ).toEqual({ kind: "video", src: VIDEO });
  });

  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
  ])("resolves a YouTube block (%s)", (url) => {
    expect(
      resolveNewsMedia({ _uid: "1", component: "media_youtube", url }, ""),
    ).toEqual({ kind: "youtube", youtubeId: "dQw4w9WgXcQ" });
  });

  it("returns null for a missing block, an empty asset, or a bad link", () => {
    expect(resolveNewsMedia(undefined, "")).toBeNull();
    expect(
      resolveNewsMedia(
        { _uid: "1", component: "media_image", image: asset("") },
        "",
      ),
    ).toBeNull();
    expect(
      resolveNewsMedia(
        { _uid: "1", component: "media_youtube", url: "not a link" },
        "",
      ),
    ).toBeNull();
  });
});

describe("getNewsShareImage", () => {
  it("crops images to 1200x630", () => {
    expect(getNewsShareImage({ kind: "image", src: IMAGE, alt: "" })).toBe(
      `${IMAGE}/m/1200x630/smart`,
    );
  });

  it("uses the YouTube thumbnail for YouTube media", () => {
    expect(getNewsShareImage({ kind: "youtube", youtubeId: "abc" })).toBe(
      "https://i.ytimg.com/vi/abc/hqdefault.jpg",
    );
  });

  it("has no share image for videos or missing media", () => {
    expect(getNewsShareImage({ kind: "video", src: VIDEO })).toBeUndefined();
    expect(getNewsShareImage(null)).toBeUndefined();
  });
});
