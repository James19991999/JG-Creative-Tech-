import type { MetadataRoute } from "next";

import { siteUrl as baseUrl } from "@/lib/site-config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/client-portal",
        "/get-started/",
        "/schedule-consultation",
        "/strategic-context",
        "/api/",
      ],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
