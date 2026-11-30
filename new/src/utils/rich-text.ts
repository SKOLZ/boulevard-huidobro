export function htmlToText(html: string, length: number): string {
  return html
    .replace(/<\/(p|h\d|li|ul|ol|blockquote|pre|table|tr|div)[^>]*>/gi, "\n")
    .replace(/<br[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{2,}/g, "\n")
    .trim()
    .slice(0, length);
}

export function htmlToDescription(html: string, maxLength: number): string {
  const text = htmlToText(html, maxLength + 1).replace(/\s+/g, " ");
  if (text.length <= maxLength) return text;
  const lastSpace = text.lastIndexOf(" ", maxLength);
  const cut = text.slice(0, lastSpace > 0 ? lastSpace : maxLength);
  return `${cut.replace(/[,;:.]$/, "")}…`;
}
