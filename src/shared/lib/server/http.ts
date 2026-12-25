import "server-only";
import { NextRequest, NextResponse } from "next/server";

export function isLoopbackUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return host === "127.0.0.1" || host === "localhost" || host === "::1" || host === "[::1]";
  } catch {
    return false;
  }
}

export function extractClientKey(req: NextRequest, prefix = ""): string {
  // Доверяем только X-Real-IP, который проставляет Nginx на loopback; X-Forwarded-For клиент может подделать
  const realIp = req.headers.get("x-real-ip")?.trim();
  const raw = (realIp || "anonymous").slice(0, 64);
  return prefix ? `${prefix}:${raw}` : raw;
}

export function rateLimitJsonResponse(retryAfterSecs: number): NextResponse {
  return NextResponse.json(
    { error: "rate_limited" },
    {
      status: 429,
      headers: {
        "Retry-After": String(retryAfterSecs),
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}

/**
 * Потоково читает тело ответа, строго ограничивая фактический объём в байтах (не UTF-16).
 * При превышении maxBytes немедленно отменяет поток и возвращает null.
 */
export async function readResponseBytesBounded(
  resp: Response,
  maxBytes: number,
): Promise<Uint8Array<ArrayBuffer> | null> {
  const headerLen = resp.headers.get("content-length");
  if (headerLen !== null) {
    const parsedLen = Number(headerLen);
    if (Number.isFinite(parsedLen) && parsedLen > maxBytes) {
      try {
        await resp.body?.cancel();
      } catch {}
      return null;
    }
  }

  if (!resp.body) {
    return new Uint8Array(0);
  }

  const reader = resp.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
  } catch {
    await reader.cancel().catch(() => {});
    return null;
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
}

/** Читает небольшой фрагмент диагностического тела ошибки без выделения лишней памяти. */
export async function readErrorSnippetBounded(resp: Response, maxBytes = 512): Promise<string> {
  if (!resp.body) return "";
  const reader = resp.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;

  try {
    while (total < maxBytes) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value || value.byteLength === 0) continue;
      const remaining = maxBytes - total;
      const slice = value.byteLength > remaining ? value.subarray(0, remaining) : value;
      chunks.push(slice);
      total += slice.byteLength;
      if (value.byteLength > remaining) {
        await reader.cancel().catch(() => {});
        break;
      }
    }
  } catch {
    await reader.cancel().catch(() => {});
  } finally {
    reader.releaseLock();
  }

  const merged = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: false }).decode(merged).slice(0, 200);
}
