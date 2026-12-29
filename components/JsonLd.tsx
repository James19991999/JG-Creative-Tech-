import { safeJsonLd } from "@/lib/json-ld";
import { siteConfig } from "@/lib/site-config";

/**
 * Organization structured data (schema.org/Organization), injected once
 * in the root layout so every page benefits from the same rich-result
 * eligibility in search engines.
 */
export function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteConfig.fullName,
    url: siteConfig.url,
    description: siteConfig.description,
    email: siteConfig.contact.email,
    knowsAbout: [
      "Web development",
      "Digital strategy",
      "UI/UX design",
      "SEO",
      "Client portals",
    ],
    audience: { "@type": "Audience", audienceType: "Small and medium-sized businesses" },
    sameAs: [],
  };

  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: safeJsonLd(data) }}
    />
  );
}
