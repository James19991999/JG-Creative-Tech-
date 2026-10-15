/**
 * Serialises structured data for a <script type="application/ld+json"> tag.
 * Plain JSON.stringify is NOT safe to inline in HTML: a string value that
 * contains "</script>" (or an HTML comment opener) would close the tag early
 * and let the rest execute as markup. Escaping "<", ">", "&" and the JS line
 * separators as unicode escapes keeps the JSON identical for parsers while
 * making it impossible to break out of the script element.
 */
export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(new RegExp("\\u2028", "g"), "\\u2028")
    .replace(new RegExp("\\u2029", "g"), "\\u2029");
}
