import { useTranslations } from "next-intl";
import { siteConfig } from "@/lib/site-config";

type Store = { key: "googlePlay" | "appStore"; href: string };

/**
 * Google Play / App Store entries for the footer. While a store URL is empty
 * the entry is a non-interactive "Coming soon" label; once a URL is set in
 * siteConfig it becomes a real link. Plain text badges on purpose: the stores
 * require their official artwork and wording to be used only for live
 * listings, so it should be added with the real links, not before.
 */
export function StoreBadges({
  stores = [
    { key: "googlePlay", href: siteConfig.playStoreUrl },
    { key: "appStore", href: siteConfig.appStoreUrl },
  ],
  showHeading = true,
}: {
  stores?: Store[];
  /** Hide the "Mobile apps" sub-heading when a parent already provides one. */
  showHeading?: boolean;
}) {
  const t = useTranslations("footer");
  const base =
    "inline-flex flex-col rounded-lg border border-white/30 px-3.5 py-2 font-manrope leading-tight";

  return (
    <div className={showHeading ? "mt-8" : "mt-5"}>
      {showHeading && (
        <p className="text-white font-bold font-newsreader text-sm mb-3">
          {t("storesTitle")}
        </p>
      )}
      <ul className="flex flex-wrap gap-3">
        {stores.map((s) => (
          <li key={s.key}>
            {s.href ? (
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${base} text-white hover:bg-white/10 transition-colors`}
              >
                <span className="text-[11px] text-white/85">{t("availableOn")}</span>
                <span className="text-sm font-bold">{t(s.key)}</span>
                <span className="sr-only"> ({t("opensInNewTab")})</span>
              </a>
            ) : (
              <span aria-disabled="true" className={`${base} text-white/90 bg-white/5`}>
                <span className="text-[11px] uppercase tracking-wider text-white/85">
                  {t("comingSoon")}
                </span>
                <span className="text-sm font-bold">{t(s.key)}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
