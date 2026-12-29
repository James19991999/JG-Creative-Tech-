/**
 * Central site configuration. Single source of truth for navigation
 * links, contact details, and footer content so every page and
 * component stays in sync. Mirrors the copy used across the Stitch
 * screens (home, contact, footers).
 */

/**
 * The ONE place the site's official address lives. Canonical URLs, hreflang,
 * the sitemap, robots, Open Graph, JSON-LD and OG images all read it, so
 * moving to a custom domain later is a one-line change: set
 * NEXT_PUBLIC_SITE_URL in Vercel (or edit the fallback here) and redeploy.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://jg-creative-tech.vercel.app"
).replace(/\/+$/, "");

export const siteConfig = {
  name: "JG Creative Tech",
  fullName: "JG Creative Tech Solution",
  description:
    "Web development, digital strategy, and design for small and medium-sized businesses.",
  url: siteUrl,
  contact: {
    email: "info@jgcreativetechsolution.org",
    legalEmail: "legal@jgcreative.tech",
    dpoEmail: "privacy@jgcreative.tech",
    // Shown in the footer and emails. The registered business address is
    // kept separately for legal documents (privacy policy, receipts).
    address: "Remote-first studio · Working with SMEs in any time zone",
    registeredAddress: "Westlands Business District, Nairobi, Kenya",
  },
  /**
   * Where the footer QR code sends phones. Points at the live deployment
   * (not `url` above, which is the canonical/SEO domain) so a scan always
   * resolves; change this one line if the site moves. utm params let Google
   * Analytics attribute visits that came from a scan.
   */
  qrUrl: "https://jg-creative-tech.vercel.app/?utm_source=footer_qr&utm_medium=qr&utm_campaign=scan_to_install",
  /**
   * Native app listings. Empty = the footer shows a non-interactive
   * "Coming soon" badge; paste the real store URL here when an app is
   * published and the badge becomes a working link automatically.
   */
  playStoreUrl: "" as string,
  appStoreUrl: "" as string,
  social: {
    linkedin: "https://www.linkedin.com/in/james-maruti-a6738231a",
    github: "https://github.com/James19991999",
  },
  /**
   * WhatsApp click-to-chat number, in full international format with
   * no spaces/dashes/plus sign - this is exactly the format wa.me
   * links require. Real number, provided by the site owner: +254 115
   * 418 191 -> 254115418191.
   */
  whatsapp: {
    phoneNumber: "254115418191",
    /** Human-readable form of phoneNumber, shown in the footer. */
    displayNumber: "+254 115 418 191",
    defaultMessage: "Hi! I'd like to talk about a project.",
  },
} as const;

export type NavLink = {
  key: string;
  label: string;
  href: string;
};

export const primaryNavLinks: NavLink[] = [
  { key: "solutions", label: "Solutions", href: "/solutions" },
  { key: "about", label: "About", href: "/about" },
  { key: "portfolio", label: "Portfolio", href: "/portfolio" },
  { key: "insights", label: "Insights", href: "/blog" },
  { key: "contact", label: "Contact", href: "/contact" },
];

export const footerServiceLinks: NavLink[] = [
  { key: "webDevelopment", label: "Web Development", href: "/solutions" },
  { key: "digitalArchitecture", label: "Digital Architecture", href: "/digital-architecture" },
  { key: "digitalStrategy", label: "Digital Strategy", href: "/digital-strategy" },
  { key: "innovationLab", label: "Innovation Lab", href: "/innovation-lab" },
];

export const footerCompanyLinks: NavLink[] = [
  { key: "about", label: "About", href: "/about" },
  { key: "portfolio", label: "Portfolio", href: "/portfolio" },
  { key: "insights", label: "Insights", href: "/blog" },
  { key: "faq", label: "FAQ", href: "/faq" },
  { key: "contact", label: "Contact", href: "/contact" },
  { key: "clientPortal", label: "Client Portal", href: "/client-portal" },
];

export const footerLegalLinks: NavLink[] = [
  { key: "privacyPolicy", label: "Privacy Policy", href: "/legal/privacy" },
  { key: "termsOfService", label: "Terms of Service", href: "/legal/terms" },
  { key: "cookiePolicy", label: "Cookie Policy", href: "/legal/cookies" },
];
