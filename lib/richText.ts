/**
 * Prepares admin-editor HTML (already sanitized by the API) for display.
 * Pasted text often has every space saved as &nbsp;, which makes a paragraph one unbreakable
 * "word" that wraps mid-word. Non-breaking spaces in text (not inside tags) become normal spaces.
 */
export function cleanRichText(html: string): string {
  return html
    .split(/(<[^>]*>)/)
    .map((part) => (part.startsWith("<") ? part : part.replace(/&nbsp;|&#160;|&#xa0;| /gi, " ")))
    .join("")
    .replace(/<p>(\s|<br>)*<\/p>\s*$/i, "")
    .trim();
}

/** Rough reading time for rich text (≈200 words a minute), at least 1 minute. */
export function readingMinutes(html: string): number {
  const words = html.replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
