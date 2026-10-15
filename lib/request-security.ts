import { timingSafeEqual } from "crypto";

/**
 * Browser-originated state-changing requests (contact form, newsletter,
 * chat, sign-up ...) must come from our own pages. Browsers always attach an
 * `Origin` header to cross-site POSTs, so a request carrying an Origin that
 * does not match the host it was sent to is a cross-site forgery attempt
 * (e.g. an attacker's page auto-submitting a form or fetch in a victim's
 * browser). Requests with no Origin header (curl, server-to-server, same-
 * origin GET-style navigations) are not browser CSRF vectors and are allowed -
 * they are still covered by validation and rate limiting.
 */
export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;

  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false; // "null" or malformed Origin
  }

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? new URL(request.url).host;
  return originHost.toLowerCase() === host.toLowerCase();
}

/** Constant-time string comparison for secrets (bearer tokens, challenges). */
export function safeEqual(a: string | null | undefined, b: string | null | undefined): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    // Still burn a comparison so timing doesn't reveal only the length mismatch.
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/**
 * Best-effort client IP for rate limiting. On Vercel the platform sets
 * x-real-ip / overwrites x-forwarded-for, so these cannot be spoofed by the
 * caller; elsewhere the first x-forwarded-for hop is used as before.
 */
export function getClientIp(request: Request): string {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real;
  const forwarded = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || "unknown";
}
