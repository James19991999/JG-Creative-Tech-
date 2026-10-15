/**
 * Single source of truth for the site's HTTP security headers, imported
 * by next.config.mjs and unit-tested (see __tests__/security-headers.test.ts).
 *
 * Why the CSP lists specific Google origins: the client portal talks to
 * Firebase Auth / Firestore / Storage straight from the browser, and the
 * (consent-gated) Analytics component loads gtag.js. A bare
 * `connect-src 'self'` silently blocks all of that - sign-in, sign-up and
 * uploads would fail with a generic network error while the server looked
 * healthy. Every origin below is one the app really calls; nothing is
 * wildcarded wider than Firebase/Google need.
 */

const FIREBASE_CONNECT = [
  "https://identitytoolkit.googleapis.com", // Auth: sign-in / sign-up / token lookup
  "https://securetoken.googleapis.com", // Auth: token refresh
  "https://firestore.googleapis.com", // Firestore (WebChannel)
  "https://firebasestorage.googleapis.com", // Storage uploads/downloads
];

const ANALYTICS_CONNECT = [
  "https://www.google-analytics.com",
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://www.googletagmanager.com",
];

export function buildContentSecurityPolicy() {
  return [
    "default-src 'self'",
    // 'unsafe-inline' is still required for Next.js' inline bootstrap and the
    // theme-init script; gtag.js is the only third-party script.
    "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob: https://lh3.googleusercontent.com https://firebasestorage.googleapis.com https://www.google-analytics.com https://www.googletagmanager.com",
    `connect-src 'self' ${[...FIREBASE_CONNECT, ...ANALYTICS_CONNECT].join(" ")}`,
    // Firebase Auth may open its helper iframe on <project>.firebaseapp.com.
    "frame-src 'self' https://*.firebaseapp.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "manifest-src 'self'",
    "worker-src 'self'",
    "upgrade-insecure-requests",
  ].join("; ");
}

export const securityHeaders = [
  { key: "Content-Security-Policy", value: buildContentSecurityPolicy() },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(self), payment=(), usb=(), serial=(), bluetooth=(), accelerometer=(), gyroscope=(), magnetometer=(), interest-cohort=()",
  },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  // Isolates our browsing context from cross-origin windows (Spectre-class
  // and window.opener attacks) without breaking same-site popups.
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];
