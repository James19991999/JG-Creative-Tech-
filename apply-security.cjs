// Security hardening: request-size caps, stricter message rule, no-framing headers. Safe to run twice.
// Run from the project root:  node apply-security.cjs
const fs = require("fs");
const path = require("path");
const REQUEST_BODY = "/**\n * Reads a JSON request body with a hard size cap.\n *\n * `request.json()` buffers whatever the caller sends before any validation\n * runs, so an oversized body costs memory and CPU even on a route that would\n * reject it a moment later. This checks the declared Content-Length first\n * (cheap reject) and then the real byte length of what was read (a client can\n * lie about, or omit, Content-Length).\n *\n * Throws `BodyTooLargeError` when over the cap, or the usual SyntaxError for\n * malformed JSON. Routes already treat any throw here as \"400 Invalid request\n * body\", so adopting this needs no other change.\n */\nexport class BodyTooLargeError extends Error {\n  constructor(maxBytes: number) {\n    super(`Request body exceeds ${maxBytes} bytes.`);\n    this.name = \"BodyTooLargeError\";\n  }\n}\n\n/** 16 KB: far above any real form on this site, far below an abuse payload. */\nexport const DEFAULT_MAX_BODY_BYTES = 16 * 1024;\n\nexport async function readJsonBody(\n  request: Request,\n  maxBytes: number = DEFAULT_MAX_BODY_BYTES,\n): Promise<unknown> {\n  const declared = Number(request.headers.get(\"content-length\"));\n  if (Number.isFinite(declared) && declared > maxBytes) {\n    throw new BodyTooLargeError(maxBytes);\n  }\n  const text = await request.text();\n  if (Buffer.byteLength(text, \"utf8\") > maxBytes) {\n    throw new BodyTooLargeError(maxBytes);\n  }\n  return JSON.parse(text);\n}\n";
const TESTS_APPEND = "\nimport { readJsonBody, BodyTooLargeError, DEFAULT_MAX_BODY_BYTES } from \"@/lib/request-body\";\nimport { POST as contactPost } from \"@/app/api/contact/route\";\nimport fs from \"fs\";\nimport path from \"path\";\n\ndescribe(\"readJsonBody (request size cap)\", () => {\n  const post = (body: string, headers: Record<string, string> = {}) =>\n    new Request(\"https://jg.example/api/x\", { method: \"POST\", body, headers });\n\n  it(\"parses normal JSON\", async () => {\n    await expect(readJsonBody(post('{\"a\":1}'))).resolves.toEqual({ a: 1 });\n  });\n  it(\"rejects a body whose declared Content-Length is over the cap\", async () => {\n    await expect(\n      readJsonBody(post(\"{}\", { \"content-length\": String(DEFAULT_MAX_BODY_BYTES + 1) })),\n    ).rejects.toBeInstanceOf(BodyTooLargeError);\n  });\n  it(\"rejects an oversized body even when Content-Length is missing or lies\", async () => {\n    const big = JSON.stringify({ x: \"a\".repeat(DEFAULT_MAX_BODY_BYTES + 10) });\n    await expect(readJsonBody(post(big, { \"content-length\": \"5\" }))).rejects.toBeInstanceOf(BodyTooLargeError);\n  });\n  it(\"counts bytes, not characters (multi-byte text)\", async () => {\n    const big = JSON.stringify({ x: \"\u00e9\".repeat(DEFAULT_MAX_BODY_BYTES) }); // 2 bytes each\n    await expect(readJsonBody(post(big))).rejects.toBeInstanceOf(BodyTooLargeError);\n  });\n  it(\"still throws on malformed JSON\", async () => {\n    await expect(readJsonBody(post(\"{nope\"))).rejects.toThrow();\n  });\n  it(\"makes a real route answer 400 to an oversized body\", async () => {\n    const res = await contactPost(\n      new Request(\"https://jg.example/api/contact\", {\n        method: \"POST\",\n        headers: { host: \"jg.example\", \"x-real-ip\": \"203.0.113.77\" },\n        body: JSON.stringify({ details: \"x\".repeat(DEFAULT_MAX_BODY_BYTES * 2) }),\n      }),\n    );\n    expect(res.status).toBe(400);\n  });\n});\n\ndescribe(\"firestore.rules\", () => {\n  const rules = fs.readFileSync(path.join(process.cwd(), \"firestore.rules\"), \"utf8\");\n  const messages = rules.slice(rules.indexOf(\"match /messages/\"));\n  it(\"only lets a client create messages with the expected fields\", () => {\n    expect(messages).toContain('keys().hasOnly([\"body\", \"sentBy\", \"createdAt\"])');\n  });\n  it(\"denies everything not explicitly allowed\", () => {\n    expect(rules).toMatch(/match \\/\\{document=\\*\\*\\} \\{\\s*allow read, write: if false;/);\n  });\n  it(\"never lets a client write invoices or their own profile\", () => {\n    expect(rules).toMatch(/match \\/invoices\\/\\{invoiceId\\} \\{[^}]*allow write: if false;/s);\n    expect(rules).toMatch(/match \\/clients\\/\\{uid\\} \\{[^}]*allow write: if false;/s);\n  });\n});\n\ndescribe(\"public security.txt\", () => {\n  const txt = fs.readFileSync(path.join(process.cwd(), \"public/.well-known/security.txt\"), \"utf8\");\n  it(\"has a contact and an expiry that is still in the future\", () => {\n    expect(txt).toMatch(/^Contact: mailto:/m);\n    const expires = txt.match(/^Expires: (.+)$/m)?.[1];\n    expect(expires).toBeTruthy();\n    expect(new Date(expires!).getTime()).toBeGreaterThan(Date.now());\n  });\n});\n";
const MARK = "readJsonBody (request size cap)";

function patch(file, fn) {
  const before = fs.readFileSync(file, "utf8");
  const after = fn(before);
  if (after === before) { console.log("unchanged (already applied?):", file); return; }
  fs.writeFileSync(file, after); console.log("patched", file);
}

fs.mkdirSync("lib", { recursive: true });
fs.writeFileSync("lib/request-body.ts", REQUEST_BODY); console.log("wrote lib/request-body.ts");

const routes = {
  "app/api/contact/route.ts": "", "app/api/newsletter/route.ts": "", "app/api/schedule-consultation/route.ts": "",
  "app/api/client-portal/sign-up/route.ts": "", "app/api/admin/reply/route.ts": "", "app/api/billing/intasend-checkout/route.ts": "",
  "app/api/webhooks/intasend/route.ts": "", "app/api/chat/route.ts": ", 64 * 1024",
};
for (const [f, lim] of Object.entries(routes)) {
  patch(f, (s) => {
    if (s.includes("readJsonBody")) return s;
    if (!s.includes("await request.json()")) throw new Error("expected request.json() in " + f);
    s = s.replace("await request.json()", f.includes("webhooks") ? "(await readJsonBody(request)) as typeof body" : "await readJsonBody(request" + lim + ")");
    if (f.includes("webhooks")) { /* typed body */ }
    return 'import { readJsonBody } from "@/lib/request-body";\n' + s;
  });
}

patch("firestore.rules", (s) => {
  if (s.includes('hasOnly(["body", "sentBy", "createdAt"])')) return s;
  const old = "          && request.resource.data.body.size() > 0\n          && request.resource.data.body.size() <= 2000;";
  if (!s.includes(old)) throw new Error("messages rule not found in firestore.rules - apply by hand");
  return s.replace(old, "          && request.resource.data.body.size() > 0\n          && request.resource.data.body.size() <= 2000\n          // Only the fields the portal really sends - no extra or oversized\n          // attacker-chosen fields on the document.\n          && request.resource.data.createdAt is string\n          && request.resource.data.createdAt.size() <= 40\n          && request.resource.data.keys().hasOnly([\"body\", \"sentBy\", \"createdAt\"]);");
});

patch("lib/security-headers.mjs", (s) => s.replace("frame-ancestors 'self'", "frame-ancestors 'none'").replace('value: "SAMEORIGIN"', 'value: "DENY"'));
patch("__tests__/security-headers.test.ts", (s) => s.replace("frame-ancestors 'self'", "frame-ancestors 'none'"));
patch("__tests__/security-hardening.test.ts", (s) => (s.includes(MARK) ? s : s + TESTS_APPEND));
console.log("Done. Now: npm run build, then deploy the Firestore rules: firebase deploy --only firestore:rules");
