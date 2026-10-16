/**
 * Reads a JSON request body with a hard size cap.
 *
 * `request.json()` buffers whatever the caller sends before any validation
 * runs, so an oversized body costs memory and CPU even on a route that would
 * reject it a moment later. This checks the declared Content-Length first
 * (cheap reject) and then the real byte length of what was read (a client can
 * lie about, or omit, Content-Length).
 *
 * Throws `BodyTooLargeError` when over the cap, or the usual SyntaxError for
 * malformed JSON. Routes already treat any throw here as "400 Invalid request
 * body", so adopting this needs no other change.
 */
export class BodyTooLargeError extends Error {
  constructor(maxBytes: number) {
    super(`Request body exceeds ${maxBytes} bytes.`);
    this.name = "BodyTooLargeError";
  }
}

/** 16 KB: far above any real form on this site, far below an abuse payload. */
export const DEFAULT_MAX_BODY_BYTES = 16 * 1024;

export async function readJsonBody(
  request: Request,
  maxBytes: number = DEFAULT_MAX_BODY_BYTES,
): Promise<unknown> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) {
    throw new BodyTooLargeError(maxBytes);
  }
  const text = await request.text();
  if (Buffer.byteLength(text, "utf8") > maxBytes) {
    throw new BodyTooLargeError(maxBytes);
  }
  return JSON.parse(text);
}
