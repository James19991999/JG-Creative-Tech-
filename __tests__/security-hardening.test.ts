/** @jest-environment node */
import { isSameOriginRequest, safeEqual, getClientIp } from "@/lib/request-security";
import { safeJsonLd } from "@/lib/json-ld";
import { renderMarkdown } from "@/lib/blog";
import { sanitizeFileName, ALLOWED_UPLOAD_TYPES } from "@/lib/client-portal/actions";
import { isRateLimited } from "@/lib/rate-limit";

const req = (headers: Record<string, string>) =>
  new Request("https://jg.example/api/contact", { method: "POST", headers });

describe("isSameOriginRequest", () => {
  it("allows requests with no Origin (non-browser clients)", () => {
    expect(isSameOriginRequest(req({ host: "jg.example" }))).toBe(true);
  });
  it("allows a matching Origin", () => {
    expect(isSameOriginRequest(req({ host: "jg.example", origin: "https://jg.example" }))).toBe(true);
  });
  it("blocks a cross-site Origin", () => {
    expect(isSameOriginRequest(req({ host: "jg.example", origin: "https://evil.example" }))).toBe(false);
  });
  it("blocks Origin: null and malformed origins", () => {
    expect(isSameOriginRequest(req({ host: "jg.example", origin: "null" }))).toBe(false);
  });
  it("honours x-forwarded-host behind a proxy", () => {
    expect(
      isSameOriginRequest(req({ host: "internal", "x-forwarded-host": "jg.example", origin: "https://jg.example" }))
    ).toBe(true);
  });
});

describe("safeEqual / getClientIp", () => {
  it("compares secrets correctly", () => {
    expect(safeEqual("Bearer abc", "Bearer abc")).toBe(true);
    expect(safeEqual("Bearer abc", "Bearer abd")).toBe(false);
    expect(safeEqual("short", "longer-value")).toBe(false);
    expect(safeEqual(null, "x")).toBe(false);
  });
  it("prefers x-real-ip over a spoofable x-forwarded-for", () => {
    expect(getClientIp(req({ "x-real-ip": "1.2.3.4", "x-forwarded-for": "6.6.6.6" }))).toBe("1.2.3.4");
    expect(getClientIp(req({ "x-forwarded-for": "5.5.5.5, 7.7.7.7" }))).toBe("5.5.5.5");
    expect(getClientIp(req({}))).toBe("unknown");
  });
});

describe("safeJsonLd", () => {
  it("cannot be broken out of with </script>", () => {
    const out = safeJsonLd({ name: "</script><script>alert(1)</script>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });
});

describe("markdown links", () => {
  it("drops javascript: and data: links to plain text", () => {
    const html = renderMarkdown("[click](javascript:alert(1)) and [x](data:text/html;base64,AAAA)");
    expect(html).not.toMatch(/href="javascript:/i);
    expect(html).not.toMatch(/href="data:/i);
    expect(html).toContain("click");
  });
  it("keeps https, mailto, relative and anchor links", () => {
    const html = renderMarkdown("[a](https://x.com) [b](mailto:a@b.co) [c](/blog) [d](#top)");
    expect(html).toContain('href="https://x.com"');
    expect(html).toContain('href="mailto:a@b.co"');
    expect(html).toContain('href="/blog"');
    expect(html).toContain('href="#top"');
  });
  it("rejects protocol-relative URLs", () => {
    expect(renderMarkdown("[x](//evil.example)")).not.toContain("href=");
  });
});

describe("upload hardening", () => {
  it("strips path separators and odd characters from file names", () => {
    expect(sanitizeFileName("../../etc/passwd")).not.toContain("/");
    expect(sanitizeFileName("..\\..\\x.exe")).not.toContain("\\");
    expect(sanitizeFileName("<script>.pdf")).toBe("_script_.pdf");
    expect(sanitizeFileName("")).toBe("file");
  });
  it("does not allow active content types", () => {
    const list = ALLOWED_UPLOAD_TYPES as readonly string[];
    for (const bad of ["text/html", "image/svg+xml", "application/javascript", "application/x-msdownload"]) {
      expect(list).not.toContain(bad);
    }
  });
});

describe("rate limiter memory bound", () => {
  it("still limits and does not throw with many distinct keys", () => {
    for (let i = 0; i < 12000; i++) isRateLimited(`k${i}`, 5, 60_000);
    expect(isRateLimited("same", 2, 60_000)).toBe(false);
    expect(isRateLimited("same", 2, 60_000)).toBe(false);
    expect(isRateLimited("same", 2, 60_000)).toBe(true);
  });
});
