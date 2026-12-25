import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isVoiceKey, VOICE_OPTION_BY_KEY, type VoiceKey } from "@/shared";
import { checkRateLimit } from "@/shared/lib/rate-limit";
import {
  extractClientKey,
  isLoopbackUrl,
  rateLimitJsonResponse,
  readErrorSnippetBounded,
  readResponseBytesBounded,
} from "@/shared/lib/server/http";

export const dynamic = "force-dynamic";

const MAX_AUDIO_BYTES = 256 * 1024;
const FETCH_TIMEOUT_MS = 18_000;
const AUDIO_CACHE_TTL_MS = 6 * 60 * 60 * 1000;
const FAILURE_COOLDOWN_MS = 60_000;
const CACHE_HIT_RATE_LIMIT = 60;
const CACHE_MISS_RATE_LIMIT = 20;
const STATIC_AUDIO_DIR = join(process.cwd(), "public", "audio");

interface CachedAudio {
  bytes: Uint8Array<ArrayBuffer>;
  expiresAtMs: number;
  staticAsset: boolean;
}

const audioCache = new Map<VoiceKey, CachedAudio>();
const inFlight = new Map<VoiceKey, Promise<Uint8Array<ArrayBuffer> | null>>();
const failedUntilByKey = new Map<VoiceKey, number>();
const staticChecked = new Set<VoiceKey>();

/** Проверяет базовую сигнатуру MP3-потока (ID3v2 тег или MPEG frame sync word). */
function looksLikeMp3(buf: Uint8Array): boolean {
  if (buf.byteLength < 256) return false;
  // ID3v2 header: "ID3"
  if (buf[0] === 0x49 && buf[1] === 0x44 && buf[2] === 0x33) {
    return true;
  }
  // MPEG audio frame sync: 11 set bits (0xFF followed by 0xE0 mask)
  if (buf[0] === 0xff && ((buf[1] ?? 0) & 0xe0) === 0xe0) {
    return true;
  }
  return false;
}

function isAudioContentType(raw: string | null): boolean {
  if (!raw) return false;
  const mediaType = raw.split(";")[0]?.trim().toLowerCase() ?? "";
  return mediaType === "audio/mpeg" || mediaType === "audio/mp3" || mediaType === "application/octet-stream";
}

async function tryReadStaticSample(key: VoiceKey): Promise<Uint8Array<ArrayBuffer> | null> {
  try {
    const raw = await readFile(join(STATIC_AUDIO_DIR, `${key}.mp3`));
    if (raw.byteLength > MAX_AUDIO_BYTES || !looksLikeMp3(raw)) {
      return null;
    }
    const copy = new Uint8Array(raw.byteLength);
    copy.set(raw);
    return copy;
  } catch {
    return null;
  }
}

async function fetchSampleFromDaemon(key: VoiceKey): Promise<Uint8Array<ArrayBuffer> | null> {
  const daemonUrl = (process.env.TTS_DAEMON_URL ?? "http://127.0.0.1:8765/tts").trim();
  if (!isLoopbackUrl(daemonUrl)) {
    console.error("[tts-sample] Rejected non-loopback TTS_DAEMON_URL:", daemonUrl);
    return null;
  }

  const spec = VOICE_OPTION_BY_KEY[key];
  const payload = JSON.stringify({
    text: spec.sampleText,
    voice: spec.edgeId,
    rate: "+0%",
  });
  const payloadBytes = new TextEncoder().encode(payload);
  const daemonToken = (process.env.TTS_DAEMON_TOKEN ?? "").trim();
  const headers: Record<string, string> = {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": String(payloadBytes.byteLength),
    Connection: "close",
  };
  if (daemonToken) {
    headers["X-Internal-Token"] = daemonToken;
  }

  try {
    const resp = await fetch(daemonUrl, {
      method: "POST",
      headers,
      body: payloadBytes,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!resp.ok) {
      const errText = await readErrorSnippetBounded(resp, 512);
      console.error(`[tts-sample] Daemon returned HTTP ${resp.status} for ${key}: ${errText}`);
      return null;
    }

    const contentType = resp.headers.get("content-type");
    if (!isAudioContentType(contentType)) {
      await resp.body?.cancel().catch(() => {});
      console.error(
        `[tts-sample] Rejected unexpected Content-Type "${contentType ?? ""}" for ${key}`,
      );
      return null;
    }

    const buf = await readResponseBytesBounded(resp, MAX_AUDIO_BYTES);
    if (!buf || !looksLikeMp3(buf)) {
      console.error(
        `[tts-sample] Rejected invalid or oversized MP3 payload for ${key} (${buf ? buf.byteLength : "overflow"} bytes)`,
      );
      return null;
    }
    return buf;
  } catch (err) {
    const name = err instanceof Error ? err.name : "unknown_error";
    console.error(`[tts-sample] Failed to reach daemon for ${key} (${name})`);
    return null;
  }
}

function getFreshCachedSample(key: VoiceKey): Uint8Array<ArrayBuffer> | null {
  const cached = audioCache.get(key);
  if (!cached) return null;
  if (cached.staticAsset || cached.expiresAtMs > Date.now()) {
    return cached.bytes;
  }
  return null;
}

async function getCachedSample(key: VoiceKey): Promise<Uint8Array<ArrayBuffer> | null> {
  const now = Date.now();
  const cached = audioCache.get(key);
  if (cached && (cached.staticAsset || cached.expiresAtMs > now)) {
    return cached.bytes;
  }

  const existing = inFlight.get(key);
  if (existing) return existing;

  const promise = (async () => {
    if (!staticChecked.has(key)) {
      const staticAudio = await tryReadStaticSample(key);
      staticChecked.add(key);
      if (staticAudio) {
        audioCache.set(key, {
          bytes: staticAudio,
          expiresAtMs: Number.POSITIVE_INFINITY,
          staticAsset: true,
        });
        return staticAudio;
      }
    }

    const failedUntil = failedUntilByKey.get(key) ?? 0;
    if (failedUntil > Date.now()) {
      return cached?.bytes ?? null;
    }

    const audio = await fetchSampleFromDaemon(key);
    if (audio) {
      failedUntilByKey.delete(key);
      audioCache.set(key, {
        bytes: audio,
        expiresAtMs: Date.now() + AUDIO_CACHE_TTL_MS,
        staticAsset: false,
      });
      return audio;
    }

    failedUntilByKey.set(key, Date.now() + FAILURE_COOLDOWN_MS);
    // При сбое демона продолжаем отдавать последний валидный кэшированный MP3
    return cached?.bytes ?? null;
  })().finally(() => {
    inFlight.delete(key);
  });

  inFlight.set(key, promise);
  return promise;
}

type ParsedByteRange =
  | { kind: "none" }
  | { kind: "ok"; start: number; end: number }
  | { kind: "unsatisfiable" };

/** Разбор одного диапазона Range по RFC 9110 (включая суффиксный bytes=-N). */
function parseByteRange(rangeHeader: string | null, total: number): ParsedByteRange {
  if (!rangeHeader) return { kind: "none" };
  const trimmed = rangeHeader.trim();
  if (!trimmed.toLowerCase().startsWith("bytes=")) return { kind: "none" };
  const spec = trimmed.slice(6).trim();
  // Мульти-диапазоны не поддерживаются - игнорируем заголовок целиком по RFC 9110
  if (!spec || spec.includes(",")) return { kind: "none" };

  const match = /^(\d*)-(\d*)$/.exec(spec);
  if (!match) return { kind: "none" };

  const startStr = match[1] ?? "";
  const endStr = match[2] ?? "";

  if (!startStr && !endStr) {
    return { kind: "none" };
  }

  if (total <= 0) {
    return { kind: "unsatisfiable" };
  }

  // Суффиксный диапазон: bytes=-N (последние N байт)
  if (!startStr && endStr) {
    const suffixLen = Number.parseInt(endStr, 10);
    if (!Number.isFinite(suffixLen) || suffixLen <= 0) {
      return { kind: "unsatisfiable" };
    }
    const start = Math.max(0, total - suffixLen);
    return { kind: "ok", start, end: total - 1 };
  }

  // Обычный диапазон: bytes=start- или bytes=start-end
  const start = Number.parseInt(startStr, 10);
  if (!Number.isFinite(start) || start < 0 || start >= total) {
    return { kind: "unsatisfiable" };
  }

  if (!endStr) {
    return { kind: "ok", start, end: total - 1 };
  }

  const end = Number.parseInt(endStr, 10);
  if (!Number.isFinite(end) || end < start) {
    return { kind: "none" };
  }

  return { kind: "ok", start, end: Math.min(end, total - 1) };
}

export async function GET(req: NextRequest) {
  const voiceParam = req.nextUrl.searchParams.get("voice");
  if (!isVoiceKey(voiceParam)) {
    return NextResponse.json(
      { error: "invalid_voice" },
      { status: 400, headers: { "X-Content-Type-Options": "nosniff" } },
    );
  }

  const cachedHit = getFreshCachedSample(voiceParam);
  const limit = cachedHit
    ? checkRateLimit(extractClientKey(req, "tts-hit"), CACHE_HIT_RATE_LIMIT)
    : checkRateLimit(extractClientKey(req, "tts"), CACHE_MISS_RATE_LIMIT);
  if (!limit.allowed) {
    return rateLimitJsonResponse(limit.retryAfterSecs);
  }

  const audio = cachedHit ?? (await getCachedSample(voiceParam));
  if (!audio) {
    return NextResponse.json(
      { error: "sample_unavailable" },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
  }

  const total = audio.byteLength;
  const parsedRange = parseByteRange(req.headers.get("range"), total);

  if (parsedRange.kind === "unsatisfiable") {
    return new NextResponse(null, {
      status: 416,
      headers: {
        "Content-Range": `bytes */${total}`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  if (parsedRange.kind === "ok") {
    const slice = audio.subarray(parsedRange.start, parsedRange.end + 1);
    return new NextResponse(slice, {
      status: 206,
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": String(slice.byteLength),
        "Content-Range": `bytes ${parsedRange.start}-${parsedRange.end}/${total}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  return new NextResponse(audio, {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(total),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
