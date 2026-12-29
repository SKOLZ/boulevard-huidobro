import { describe, expect, it } from "vitest";
import { htmlToDescription, htmlToText } from "./rich-text";

describe("htmlToText", () => {
  it("turns block endings and <br> into single line breaks", () => {
    const html = "<p>First</p><p>Second<br>line</p><ul><li>Item</li></ul>";

    expect(htmlToText(html, 100)).toBe("First\nSecond\nline\nItem");
  });

  it("strips tags and collapses whitespace", () => {
    expect(htmlToText("<p>  Hello   <b>bold</b>  world </p>", 100)).toBe(
      "Hello bold world",
    );
  });

  it("cuts the text to the given length", () => {
    expect(htmlToText("<p>Hello world</p>", 5)).toBe("Hello");
  });
});

describe("htmlToDescription", () => {
  it("returns short text unchanged, on one line", () => {
    expect(htmlToDescription("<p>Short</p><p>text</p>", 160)).toBe(
      "Short text",
    );
  });

  it("cuts at the last whole word and adds an ellipsis", () => {
    expect(htmlToDescription("<p>one two three four</p>", 12)).toBe("one two…");
  });

  it("drops trailing punctuation before the ellipsis", () => {
    expect(htmlToDescription("<p>one two, three four</p>", 12)).toBe(
      "one two…",
    );
  });

  it("cuts mid-word when there is no space to cut at", () => {
    expect(htmlToDescription("<p>abcdefghijkl</p>", 5)).toBe("abcde…");
  });
});
