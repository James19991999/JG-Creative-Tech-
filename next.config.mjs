import createNextIntlPlugin from "next-intl/plugin";

import { securityHeaders } from "./lib/security-headers.mjs";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Don't advertise the framework (X-Powered-By) to scanners.
  poweredByHeader: false,
  // Lets next/jest transform next-intl's ESM-only build during tests
  // instead of skipping it - without this, every component that
  // imports i18n/navigation.ts fails to load under Jest with a
  // "Unexpected token 'export'" error (next/jest defaults to ignoring
  // all of node_modules unless a package is explicitly listed here).
  transpilePackages: [
    "next-intl",
    "use-intl",
    "@formatjs/fast-memoize",
    "@formatjs/icu-messageformat-parser",
    "@formatjs/icu-skeleton-parser",
    "@schummar/icu-type-parser",
    "icu-minify",
    "intl-messageformat",
  ],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/aida-public/**",
      },
    ],
    formats: ["image/avif", "image/webp"],
    // Local, first-party SVG illustrations (public/portfolio/*.svg) -
    // self-authored, no embedded scripts, replacing dead external
    // placeholder images. Off by default because SVGs from untrusted
    // sources can carry XSS payloads; safe here since these are ours.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },

  // Case studies that were removed from the portfolio. Send anyone with an
  // old link (search results, shared URLs) to the portfolio instead of a 404.
  async redirects() {
    return [
      {
        source: "/:locale(en|sw)?/portfolio/:slug(sammy-dylax-logistics|gm-global-ventures|apex-realty)",
        destination: "/portfolio",
        permanent: false,
      },
    ];
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          ...securityHeaders,
        ],
      },
      // Aggressive caching for immutable Next.js build assets
      {
        source: "/_next/static/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" },
        ],
      },
      // Self-hosted icon font: cache for 30 days, refresh quietly in the background.
      {
        source: "/fonts/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" },
        ],
      },
      // Cache favicon/icons for a day (OG images are handled by Next's
      // own file-convention route caching, not this rule)
      {
        source: "/(favicon.ico|icon.png|apple-icon.png)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
