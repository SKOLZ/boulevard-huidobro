import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ProjectPage, TextImage } from "#storyblok/components";
import { RichText, type RichTextProps } from "./index";

type Doc = ProjectPage["content"];
type Node = NonNullable<Doc["content"]>[number];

const IMAGE = "https://a.storyblok.com/f/1/600x750/abc/photo.jpg";

function text(value: string): Node {
  return { type: "text", text: value };
}

function paragraph(...content: Node[]): Node {
  return { type: "paragraph", content };
}

function image(alt: string): Node {
  return {
    type: "image",
    attrs: {
      id: 1,
      src: IMAGE,
      alt,
      title: null,
      source: null,
      copyright: null,
      meta_data: null,
    },
  };
}

function textImage(value: string, filename: string): Node {
  const block: TextImage = {
    _uid: "1",
    component: "text_image",
    text: { type: "doc", content: [paragraph(text(value))] },
    image: {
      filename,
      alt: "Foto",
      fieldtype: "asset",
      id: 1,
      name: "",
      title: null,
      focus: null,
    },
  };
  return { type: "blok", attrs: { id: "1", body: [block] } } as unknown as Node;
}

// Reduces images to their alt text and drops classes, to keep the markup readable.
function render(content: Node[], components?: RichTextProps["components"]) {
  return renderToStaticMarkup(
    createElement(RichText, { document: { type: "doc", content }, components }),
  )
    .replace(/<link[^>]*>/g, "")
    .replace(/ class="[^"]*"/g, "")
    .replace(/<img[^>]* alt="([^"]*)"[^>]*>/g, "<img $1>");
}

describe("RichText", () => {
  it("escapes HTML written in the text", () => {
    expect(render([paragraph(text("<script>alert(1)</script>"))])).toBe(
      "<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>",
    );
  });

  it("renders a text-image block beside the regular content", () => {
    expect(
      render([paragraph(text("Antes")), textImage("Al lado", IMAGE)]),
    ).toBe(
      "<p>Antes</p><div><div><div><p>Al lado</p></div><img Foto></div></div>",
    );
  });

  it("keeps the text of a text-image block that has no image", () => {
    expect(render([textImage("Solo texto", "")])).toBe("<p>Solo texto</p>");
  });

  it("unwraps the paragraphs Storyblok's editor puts around images", () => {
    expect(render([image("Suelta"), paragraph(image("Envuelta"))])).toBe(
      "<img Suelta><img Envuelta>",
    );
  });

  it("keeps the paragraph when an image shares it with text", () => {
    expect(render([paragraph(text("Antes"), image("Foto"))])).toBe(
      "<p>Antes<img Foto></p>",
    );
  });

  it("drops empty paragraphs", () => {
    expect(render([paragraph(text("Fin")), { type: "paragraph" }])).toBe(
      "<p>Fin</p>",
    );
  });

  it("renders alignment without inline styles, which the CSP blocks", () => {
    const content = [text("Texto")];

    expect(
      render([
        { type: "heading", attrs: { level: 2, textAlign: "center" }, content },
        { type: "paragraph", attrs: { textAlign: "center" }, content },
      ]),
    ).toBe("<h2>Texto</h2><p>Texto</p>");
  });

  it("applies overrides, also inside blocks, and keeps the other defaults", () => {
    const components: RichTextProps["components"] = {
      paragraph: ({ children }) => createElement("blockquote", null, children),
    };

    expect(
      render(
        [paragraph(text("Cita")), textImage("Al lado", IMAGE), image("Foto 2")],
        components,
      ),
    ).toBe(
      "<blockquote>Cita</blockquote><div><div><div><blockquote>Al lado</blockquote></div><img Foto></div></div><img Foto 2>",
    );
  });
});
