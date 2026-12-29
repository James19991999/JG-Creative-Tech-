import { routing } from "@/i18n/routing";

/**
 * Canonical + hreflang for a page. Each language version is its own
 * canonical URL (Swahili must NOT point its canonical at the English page,
 * or search engines drop the Swahili page), and every version lists all
 * versions, plus x-default for the English one. Paths are relative; the
 * root layout's metadataBase turns them into absolute URLs.
 */
export function localeAlternates(locale: string, path: string) {
  const tail = path === "/" ? "" : path;
  const urlFor = (l: string) =>
    l === routing.defaultLocale ? tail || "/" : `/${l}${tail}`;
  const languages: Record<string, string> = {};
  for (const l of routing.locales) languages[l] = urlFor(l);
  languages["x-default"] = urlFor(routing.defaultLocale);
  return { canonical: urlFor(locale), languages };
}
