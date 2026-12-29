import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "JG Creative Tech Solution",
    short_name: "JG Creative Tech",
    description:
      "Premium digital infrastructure, web development, and growth strategy for Kenyan SMEs.",
    start_url: "/",
    display: "standalone",
    background_color: "#2361e7",
    theme_color: "#2361e7",
    // 192 + 512 are what Chrome/Edge (Windows, macOS, ChromeOS, Android)
    // need to offer "Install". The artwork is a full-bleed square with the
    // lettering inside the maskable safe zone, so the same files serve as
    // maskable icons (Android crops them to a circle/squircle without
    // cutting the "JG"). No orientation lock, so tablets and desktop
    // windows can rotate/resize freely.
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png", purpose: "any" },
    ],
    categories: ["business", "technology"],
  };
}
