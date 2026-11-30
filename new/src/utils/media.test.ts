import { describe, expect, it } from "vitest";
import { getNewsShareImage, resolveNewsMedia } from "./media";

const IMAGE = "https://a.storyblok.com/f/1/abc/photo.jpg";
const VIDEO = "https://a.storyblok.com/f/1/abc/clip.mp4";

describe("resolveNewsMedia", () => {
  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://www.youtube.com/shorts/dQw4w9WgXcQ",
  ])("prefers a YouTube link over the media field (%s)", (url) => {
    expect(resolveNewsMedia({ filename: IMAGE }, url, "")).toEqual({
      kind: "youtube",
      youtubeId: "dQw4w9WgXcQ",
    });
  });

  it("detects videos by file extension", () => {
    expect(resolveNewsMedia({ filename: VIDEO }, "", "")).toEqual({
      kind: "video",
      src: VIDEO,
    });
  });

  it("uses the asset alt text, or the fallback when it is empty", () => {
    expect(
      resolveNewsMedia({ filename: IMAGE, alt: "Photo" }, "", "Title"),
    ).toEqual({ kind: "image", src: IMAGE, alt: "Photo" });
    expect(resolveNewsMedia({ filename: IMAGE, alt: "" }, "", "Title")).toEqual(
      { kind: "image", src: IMAGE, alt: "Title" },
    );
  });

  it("returns null without media or a valid YouTube link", () => {
    expect(resolveNewsMedia(null, "", "")).toBeNull();
    expect(resolveNewsMedia({ filename: "" }, "not a link", "")).toBeNull();
  });
});

describe("getNewsShareImage", () => {
  it("crops Storyblok images to 1200x630", () => {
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
