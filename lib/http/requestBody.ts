export type BodyReadResult =
  | { ok: true; value: unknown }
  | { ok: false; status: 400 | 403 | 413 | 415; error: string };

export type BytesReadResult =
  | { ok: true; value: Uint8Array }
  | { ok: false; status: 400 | 403 | 413; error: string };

export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

async function readLimitedBytes(request: Request, maxBytes: number): Promise<BytesReadResult> {
  if (!isSameOriginRequest(request)) return { ok: false, status: 403, error: "This request origin is not allowed." };
  const declaredLength = request.headers.get("content-length");
  if (declaredLength && Number(declaredLength) > maxBytes) return { ok: false, status: 413, error: "The request is too large." };
  if (!request.body) return { ok: false, status: 400, error: "The request body is empty." };

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        return { ok: false, status: 413, error: "The request is too large." };
      }
      chunks.push(value);
    }
  } catch {
    return { ok: false, status: 400, error: "Could not read the request body." };
  }

  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { ok: true, value: bytes };
}

export async function readJsonBody(request: Request, maxBytes = 64 * 1024): Promise<BodyReadResult> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase();
  if (contentType !== "application/json") return { ok: false, status: 415, error: "Send this request as JSON." };
  const bytes = await readLimitedBytes(request, maxBytes);
  if (!bytes.ok) return bytes;
  try {
    return { ok: true, value: JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes.value)) as unknown };
  } catch {
    return { ok: false, status: 400, error: "Please send valid JSON." };
  }
}

export function readRequestBytes(request: Request, maxBytes: number) {
  return readLimitedBytes(request, maxBytes);
}
