import { Link } from "@/i18n/navigation";
import { LogoLockup } from "@/components/Logo";
import { useTranslations } from "next-intl";
import {
  footerCompanyLinks,
  footerLegalLinks,
  footerServiceLinks,
  siteConfig,
} from "@/lib/site-config";
import { portfolioProjects } from "@/lib/portfolio";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { FooterQrCode } from "@/components/FooterQrCode";
import { StoreBadges } from "@/components/StoreBadges";
import { PromoBanner } from "@/components/PromoBanner";

// Products JG Creative Tech runs itself (live apps), from the portfolio data so
// the footer can never drift from the Portfolio page.
const footerProducts = portfolioProjects.filter(
  (p) => p.kind === "product" && p.liveUrl,
);

const linkClass =
  "text-white/80 hover:text-white underline-offset-4 hover:underline transition-colors rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const headingClass = "text-white font-bold font-newsreader text-lg mb-5";
const iconButtonClass =
  "w-10 h-10 rounded-full border border-white/25 flex items-center justify-center text-white hover:bg-white/10 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

/**
 * Site footer, laid out in the conventional order visitors expect:
 *   0. consultation banner (optional)
 *   1. brand + social | newsletter card
 *   2. Services | Company | Contact | Mobile app
 *   3. legal bar (copyright, tagline, policy links)
 * Each link group is its own labelled <nav> landmark and the contact
 * details sit in a semantic <address>, so screen-reader users can jump
 * straight to a section.
 */
export function SiteFooter({ showBanner = true }: { showBanner?: boolean } = {}) {
  const year = new Date().getFullYear();
  const t = useTranslations("footer");
  const tNav = useTranslations("nav");

  return (
    <footer className="bg-primary-container text-on-primary-container px-6 md:px-12">
      <div className="max-w-7xl mx-auto">
        {/* 0. 15-second consultation banner, links to the booking page */}
        {showBanner ? (
          <div className="pt-14">
            <Link
              href="/schedule-consultation"
              aria-label={t("promoBannerLabel")}
              className="block overflow-hidden rounded-3xl ring-1 ring-white/20 shadow-2xl shadow-black/30 transition-transform duration-300 hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <PromoBanner />
            </Link>
          </div>
        ) : null}

        {/* 1. Brand + newsletter */}
        <div className="grid grid-cols-1 gap-10 py-14 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div className="min-w-0">
            <div className="mb-5">
              <LogoLockup tone="light" markClassName="h-12 w-12" />
            </div>
            <p className="font-manrope text-sm text-white/85 leading-relaxed mb-6 max-w-md">
              {t("blurb")}
            </p>
            <ul aria-label={t("followUs")} className="flex gap-3">
              <li>
                <a
                  href={siteConfig.social.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("linkedinLabel")}
                  className={iconButtonClass}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.38-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href={siteConfig.social.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("githubLabel")}
                  className={iconButtonClass}
                >
                  <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
                    <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.42c.58.1.79-.25.79-.56v-2.1c-3.2.7-3.88-1.36-3.88-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.78 1.2 1.78 1.2 1.04 1.77 2.72 1.26 3.38.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .96-.31 3.15 1.18a10.9 10.9 0 0 1 5.74 0c2.19-1.49 3.15-1.18 3.15-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.39-5.25 5.67.42.36.78 1.07.78 2.16v3.2c0 .31.2.67.8.56A11.5 11.5 0 0 0 12 .5z" />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  aria-label={t("emailLabel")}
                  className={iconButtonClass}
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    mail
                  </span>
                </a>
              </li>
            </ul>
          </div>

          <div className="min-w-0 rounded-2xl border border-white/20 bg-white/10 p-6 md:p-8 shadow-lg shadow-black/10">
            <h2 className="text-white font-bold font-newsreader text-2xl mb-4">
              {t("stayInLoop")}
            </h2>
            <NewsletterSignup />
          </div>
        </div>

        {/* 2. Link columns */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-12 py-12 border-t border-white/15 lg:grid-cols-[1fr_1.15fr_1fr_1.35fr_1.6fr] lg:gap-x-12">
          <nav aria-label={t("servicesLandmark")}>
            <h2 className={headingClass}>{t("services")}</h2>
            <ul className="space-y-3 font-manrope text-sm">
              {footerServiceLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {tNav(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("productsLandmark")}>
            <h2 className={headingClass}>{t("products")}</h2>
            <ul className="space-y-4 font-manrope text-sm">
              {footerProducts.map((product) => (
                <li key={product.slug}>
                  <a
                    href={product.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                  >
                    {product.logo && (
                      // Decorative: the product name beside it is the link text.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={product.logo}
                        alt=""
                        width={40}
                        height={40}
                        loading="lazy"
                        decoding="async"
                        className="h-10 w-10 shrink-0 rounded-[10px] shadow-md shadow-black/20 ring-1 ring-white/20 transition-transform group-hover:scale-105"
                      />
                    )}
                    <span className="min-w-0">
                      <span className="block font-semibold text-white/90 transition-colors group-hover:text-white">
                        {product.name} <span aria-hidden="true">↗</span>
                        <span className="sr-only">({t("opensInNewTab")})</span>
                      </span>
                      <span className="block text-xs text-primary-fixed-dim/80">
                        {product.category}
                      </span>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label={t("companyLandmark")}>
            <h2 className={headingClass}>{t("company")}</h2>
            <ul className="space-y-3 font-manrope text-sm">
              {footerCompanyLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    // The portal route bundles the whole Firebase SDK (~700 KB).
                    // Prefetching it from every page's footer made every visit
                    // download it; load it only when someone actually goes there.
                    prefetch={link.href.startsWith("/client-portal") ? false : undefined}
                    className={linkClass}
                  >
                    {tNav(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-2 md:col-span-1" role="group" aria-label={t("contactLandmark")}>
            <h2 className={headingClass}>{t("contact")}</h2>
            <address className="not-italic space-y-3 font-manrope text-sm text-white/85">
              <p>{siteConfig.contact.address}</p>
              <p>
                <a href={`mailto:${siteConfig.contact.email}`} className={`${linkClass} break-words`}>
                  {siteConfig.contact.email}
                </a>
              </p>
              <p>
                <a
                  href={`https://wa.me/${siteConfig.whatsapp.phoneNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t("whatsappLabel")}
                  className={linkClass}
                >
                  WhatsApp {siteConfig.whatsapp.displayNumber}
                </a>
              </p>
            </address>
          </div>

          <div className="col-span-2 md:col-span-1" role="group" aria-label={t("appHeading")}>
            <h2 className={headingClass}>{t("appHeading")}</h2>
            <div className="flex items-start gap-4">
              <div className="shrink-0 rounded-xl bg-white p-1.5 shadow-lg shadow-black/20">
                <FooterQrCode
                  url={siteConfig.qrUrl}
                  label={t("qrLabel")}
                  className="w-[84px] h-[84px] block"
                />
              </div>
              <div className="min-w-0">
                <p className="text-white font-bold font-newsreader text-sm mb-1">
                  {t("qrTitle")}
                </p>
                <p className="font-manrope text-xs text-white/85 leading-relaxed">
                  {t("qrHint")}
                </p>
              </div>
            </div>
            <StoreBadges showHeading={false} />
          </div>
        </div>

        {/* 3. Legal bar */}
        <div className="py-8 border-t border-white/15 flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
          <div className="space-y-1 font-manrope text-xs text-white/80">
            <p>{t("copyright", { year })}</p>
            <p className="italic">{t("craftedIn")}</p>
          </div>
          <nav aria-label={t("legalLandmark")}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs font-manrope">
              {footerLegalLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={`${linkClass} font-bold`}>
                    {tNav(link.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
