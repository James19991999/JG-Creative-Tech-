import type { Metadata, Viewport } from "next";
import { hasLocale } from "next-intl";
import { NextIntlClientProvider } from "next-intl";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Script from "next/script";
import "../globals.css";
import { routing } from "@/i18n/routing";
import { JsonLd } from "@/components/JsonLd";
import { RouteTransition } from "@/components/RouteTransition";
import { ServiceWorkerRegistration } from "@/components/ServiceWorkerRegistration";
import { CommandPaletteProvider } from "@/components/CommandPalette";
import { DeferredWidgets } from "@/components/DeferredWidgets";
import { getSearchIndex } from "@/lib/search-index";
import { themeInitScript } from "@/lib/theme-script";
import { siteUrl } from "@/lib/site-config";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#2361e7",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  // iOS/iPadOS "Add to Home Screen": opens full-screen like an app, with
  // the short name under the icon. (Apple has no install prompt - users
  // use Share -> Add to Home Screen; the apple-icon.png is picked up
  // automatically.)
  appleWebApp: {
    capable: true,
    title: "JG Creative Tech",
    statusBarStyle: "default",
  },
  title: {
    default: "SME Web Development & Digital Strategy | JG Creative Tech Solution",
    template: "%s | JG Creative Tech",
  },
  description:
    "JG Creative Tech Solution builds fast, reliable websites, client portals and digital strategy for small and medium-sized businesses. Book a free consultation.",
  keywords: [
    "JG Creative Tech",
    "web development for small business",
    "SME digital strategy",
    "website design for SMEs",
    "UI UX design",
    "client portal development",
    "SEO for small business",
  ],
  authors: [{ name: "JG Creative Tech Solution" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "JG Creative Tech",
    title: "SME Web Development & Digital Strategy | JG Creative Tech Solution",
    description:
      "Web development, digital strategy, and design for small and medium-sized businesses.",
  },
  twitter: {
    card: "summary_large_image",
    title: "JG Creative Tech Solution",
    description:
      "Web development, digital strategy, and design for small and medium-sized businesses.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }
  setRequestLocale(locale);

  return (
    <html lang={locale} suppressHydrationWarning>
      <head>
        {/* Text fonts are self-hosted (see globals.css); preload the two used above the fold. */}
        <link rel="preload" href="/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <link rel="preload" href="/fonts/newsreader-latin-wght-normal.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        {/* Icon font is self-hosted (see globals.css @font-face); preload so icons are there on first paint. */}
        <link rel="preload" href="/fonts/material-symbols-subset.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
        <JsonLd />
        <Script
          id="theme-init"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: themeInitScript }}
        />
      </head>
      <body className="bg-background text-on-surface font-body antialiased selection:bg-secondary-container">
        {/* Skip to main content — visible on keyboard focus, hidden otherwise */}
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-on-primary focus:rounded-lg focus:font-bold focus:shadow-lg"
        >
          Skip to main content
        </a>
        <NextIntlClientProvider>
          <CommandPaletteProvider items={getSearchIndex()}>
            <RouteTransition>{children}</RouteTransition>
            <DeferredWidgets />
            <ServiceWorkerRegistration />
          </CommandPaletteProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
