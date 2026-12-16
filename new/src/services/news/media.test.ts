import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { News } from "#storyblok/components";
import { resolveNewsMedia } from "./media";

const LARGE_THUMBNAIL =
  "https://i.ytimg.com/vi_webp/dQw4w9WgXcQ/maxresdefault.webp";

function createNews(content?: News["content"]): News {
  return {
    _uid: "1",
    component: "news",
    title: "Title",
    media: [
      {
        _uid: "2",
        component: "media_youtube",
        url: "https://youtu.be/dQw4w9WgXcQ",
      },
    ],
    content,
  };
}

function createDocument(text?: string): News["content"] {
  return {
    type: "doc",
    content: [
      { type: "paragraph", content: text ? [{ type: "text", text }] : [] },
    ],
  };
}

describe("resolveNewsMedia", () => {
  beforeEach(() => vi.stubGlobal("fetch", async () => ({ ok: true })));
  afterEach(() => vi.unstubAllGlobals());

  it.each([
    ["missing", undefined],
    ["an empty paragraph", createDocument()],
  ])("uses the large thumbnail when content is %s", async (_, content) => {
    expect(await resolveNewsMedia(createNews(content))).toEqual({
      kind: "youtube",
      youtubeId: "dQw4w9WgXcQ",
      thumbnail: LARGE_THUMBNAIL,
    });
  });

  it("keeps the default thumbnail when the post has text", async () => {
    const news = createNews(createDocument("Some text"));
    expect(await resolveNewsMedia(news)).toEqual({
      kind: "youtube",
      youtubeId: "dQw4w9WgXcQ",
    });
  });
});
