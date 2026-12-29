"use client";

import { Link } from "@/i18n/navigation";
import { useState, useEffect } from "react";
import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { primaryNavLinks } from "@/lib/site-config";
import { ThemeToggle } from "@/components/ThemeToggle";
import { SearchTriggerButton } from "@/components/SearchTriggerButton";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Logo, LogoLockup } from "@/components/Logo";

type SiteHeaderProps = {
  activeHref?: string;
  className?: string;
};

/**
 * Top navigation bar. On desktop: horizontal link row + CTA.
 * On mobile: logo mark + CTA visible at all times; tapping the menu
 * icon slides in a drawer with a short, curated list (Solutions,
 * About, Portfolio, Insights, Contact, Client Portal) - kept
 * deliberately short so it stays scannable on a small screen.
 * Digital Architecture, Digital Strategy, Innovation Lab, and legal
 * pages are reachable via the footer instead.
 */
export function SiteHeader({ activeHref, className = "" }: SiteHeaderProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  // Transparent at the very top of the page; frosted once the page scrolls,
  // so the links stay readable over the content beneath.
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const t = useTranslations("nav");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close drawer on route change
  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  // Prevent body scroll while drawer is open
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  // Deliberately a short, curated list for the mobile drawer - just
  // the primary nav plus Client Portal. Digital Architecture, Digital
  // Strategy, Innovation Lab, and Privacy Policy are still reachable
  // via the footer (visible on every page) - keeping them out here
  // is what keeps this list scannable on a small screen.
  const allNavLinks = [
    ...primaryNavLinks,
    { key: "clientPortal", label: "Client Portal", href: "/client-portal" },
  ];

  return (
    <>
      <header
        className={`fixed top-0 w-full z-50 transition-[background-color,backdrop-filter,box-shadow] duration-300 ${
          scrolled
            ? "bg-surface/80 backdrop-blur-md glass-nav"
            : "bg-transparent"
        } ${!scrolled && pathname === "/" ? "nav-on-dark" : ""} ${className}`}
      >
        <nav
          aria-label={t("primaryLandmark")}
          className="flex justify-between items-center px-6 md:px-8 py-4 max-w-7xl mx-auto"
        >
          {/* Brand: just the mark below xl (keeps mobile and tablet headers
              from wrapping next to the other controls), the full
              "JG Creative Tech Solution" lockup from xl up. aria-label
              carries the full name for screen readers either way. */}
          <Link href="/" aria-label="JG Creative Tech Solution — Home" className="shrink-0">
            <Logo className="w-10 h-10 xl:hidden" />
            <LogoLockup className="hidden xl:inline-flex" markClassName="w-10 h-10" />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex gap-8 items-center">
            {primaryNavLinks.map((link) => {
              const isActive = activeHref === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={
                    isActive
                      ? "text-ink border-b-2 border-primary font-bold pb-1 font-newsreader tracking-tight transition-colors duration-300"
                      : "text-on-surface-variant font-manrope hover:text-ink transition-colors duration-300"
                  }
                >
                  {t(link.key)}
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-1 sm:gap-3">
            <SearchTriggerButton />
            <div className="hidden md:block">
              <LanguageSwitcher />
            </div>
            {/* Theme toggle stays in the bar on every screen size so it is
                reachable without opening the mobile menu. */}
            <ThemeToggle />

            {/* CTA — always visible */}
            <Link
              href="/get-started/discovery"
              className="gradient-primary text-on-primary px-3.5 sm:px-5 py-2.5 rounded-full font-manrope font-bold text-sm whitespace-nowrap hover:opacity-90 transition-all active:scale-95"
            >
              {t("getStarted")}
            </Link>

            {/* Hamburger — mobile only */}
            <button
              type="button"
              aria-label={drawerOpen ? t("closeMenu") : t("openMenu")}
              aria-expanded={drawerOpen}
              aria-controls="mobile-nav-drawer"
              onClick={() => setDrawerOpen((prev) => !prev)}
              className="md:hidden flex flex-col justify-center items-center w-10 h-10 gap-1.5 rounded-lg hover:bg-surface-container transition-colors"
            >
              <span
                className={`block h-0.5 w-5 bg-primary transition-transform duration-300 origin-center ${
                  drawerOpen ? "rotate-45 translate-y-2" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-primary transition-opacity duration-300 ${
                  drawerOpen ? "opacity-0" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-primary transition-transform duration-300 origin-center ${
                  drawerOpen ? "-rotate-45 -translate-y-2" : ""
                }`}
              />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile drawer */}
      <div
        id="mobile-nav-drawer"
        role="dialog"
        aria-label={t("menuLandmark")}
        aria-modal="true"
        aria-hidden={!drawerOpen}
        className={`md:hidden fixed inset-0 z-40 transition-opacity duration-300 ${
          drawerOpen
            ? "opacity-100 pointer-events-auto visible"
            : "opacity-0 pointer-events-none invisible"
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-primary/60 backdrop-blur-sm"
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />

        {/* Panel */}
        <nav
          aria-label={t("mobileLandmark")}
          className={`absolute top-0 right-0 h-full w-4/5 max-w-xs bg-surface shadow-2xl flex flex-col pt-24 pb-8 px-6 transition-transform duration-300 ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <ul className="flex flex-col gap-1 flex-1">
            {allNavLinks.map((link) => {
              const isActive =
                activeHref === link.href || pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    prefetch={link.href.startsWith("/client-portal") ? false : undefined}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl font-manrope font-medium transition-colors ${
                      isActive
                        ? "bg-primary-container text-on-primary-container font-bold"
                        : "text-on-surface-variant hover:bg-surface-container-low hover:text-ink"
                    }`}
                  >
                    {t(link.key)}
                    {isActive && (
                      <span
                        className="ml-auto w-1.5 h-1.5 rounded-full bg-primary"
                        aria-hidden="true"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* Footer inside drawer */}
          <div className="border-t border-outline-variant/20 pt-6">
            <div className="flex items-center justify-between mb-6">
              <LanguageSwitcher />
            </div>
            <Link
              href="/schedule-consultation"
              className="block w-full text-center gradient-primary text-on-primary px-6 py-3 rounded-full font-manrope font-bold hover:opacity-90 transition-all"
            >
              {t("bookConsultation")}
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
}
