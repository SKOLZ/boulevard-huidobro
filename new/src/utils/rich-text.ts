import {
  renderRichText,
  type StoryblokRichTextInput,
} from "@storyblok/richtext";

export function richTextExcerpt(
  doc: StoryblokRichTextInput,
  length = 400,
): string {
  return renderRichText(doc)
    .replace(/<\/(p|h\d|li|ul|ol|blockquote|pre|table|tr|div)[^>]*>/gi, "\n")
    .replace(/<br[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, length);
}
