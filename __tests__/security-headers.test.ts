/** @jest-environment node */
import { buildContentSecurityPolicy, securityHeaders } from "@/lib/security-headers.mjs";

describe("security headers", () => {
  const csp = buildContentSecurityPolicy();
  const directive = (name: string) => csp.split("; ").find((d) => d.startsWith(name + " ")) ?? "";

  it("lets the client portal reach Firebase Auth, Firestore and Storage", () => {
    const connect = directive("connect-src");
    for (const origin of [
      "https://identitytoolkit.googleapis.com",
      "https://securetoken.googleapis.com",
      "https://firestore.googleapis.com",
      "https://firebasestorage.googleapis.com",
    ]) {
      expect(connect).toContain(origin);
    }
  });
  it("allows only the Analytics script origin, nothing wildcarded", () => {
    expect(directive("script-src")).toContain("https://www.googletagmanager.com");
    expect(directive("script-src")).not.toMatch(/\*(?!\.)|https:\s|\bdata:/);
  });
  it("blocks plugins, base-tag hijack, foreign form posts and framing", () => {
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("base-uri 'self'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("frame-ancestors 'self'");
  });
  it("ships the full header set", () => {
    const keys = securityHeaders.map((h: { key: string }) => h.key);
    for (const k of ["Content-Security-Policy", "Strict-Transport-Security", "X-Content-Type-Options", "Referrer-Policy", "Permissions-Policy", "Cross-Origin-Opener-Policy"]) {
      expect(keys).toContain(k);
    }
  });
});
