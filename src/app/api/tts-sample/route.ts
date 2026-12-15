import { NextRequest, NextResponse } from "next/server";
import { isVoiceKey, VOICE_OPTION_BY_KEY, type VoiceKey } from "@/shared/config/voices";
import { checkRateLimit } from "@/shared/lib/rate-limit";
import {
  extractClientKey,
  isLoopbackUrl,
  rateLimitJsonResponse,
} from "@/shared/lib/server/http";

export const dynamic = "force-dynamic";

const MAX_AUDIO_BYTES = 256 * 1024;
const FETCH_TIMEOUT_MS = 22_000;

const audioCache = new Map<VoiceKey, Uint8Array>();
const inFlight = new Map<VoiceKey, Promise<Uint8Array | null>>();

async function fetchSampleFromDaemon(key: VoiceKey): Promise<Uint8Array | null> {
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

  try {
    const resp = await fetch(daemonUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Length": String(payloadBytes.byteLength),
        Connection: "close",
      },
      body: payloadBytes,
      cache: "no-store",
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      console.error(
        `[tts-sample] Daemon returned HTTP ${resp.status} for ${key}: ${errText.slice(0, 200)}`,
      );
      return null;
    }

    const buf = new Uint8Array(await resp.arrayBuffer());
    if (buf.byteLength < 256 || buf.byteLength > MAX_AUDIO_BYTES) {
      console.error(`[tts-sample] Unexpected audio size for ${key}: ${buf.byteLength} bytes`);
      return null;
    }
    return buf;
  } catch (err) {
    console.error(`[tts-sample] Failed to reach daemon (${daemonUrl}) for ${key}:`, err);
    return null;
  }
}

async function getCachedSample(key: VoiceKey): Promise<Uint8Array | null> {
  const cached = audioCache.get(key);
  if (cached) return cached;

  const existing = inFlight.get(key);
  if (existing) return existing;

  const promise = fetchSampleFromDaemon(key)
    .then((audio) => {
      if (audio) audioCache.set(key, audio);
      return audio;
    })
    .finally(() => {
      inFlight.delete(key);
    });

  inFlight.set(key, promise);
  return promise;
}

export async function GET(req: NextRequest) {
  const voiceParam = req.nextUrl.searchParams.get("voice");
  if (!isVoiceKey(voiceParam)) {
    return NextResponse.json(
      { error: "invalid_voice" },
      { status: 400, headers: { "X-Content-Type-Options": "nosniff" } },
    );
  }

  const limit = checkRateLimit(extractClientKey(req, "tts"));
  if (!limit.allowed) {
    return rateLimitJsonResponse(limit.retryAfterSecs);
  }

  const audio = await getCachedSample(voiceParam);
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
  const rangeHeader = req.headers.get("range");
  if (rangeHeader) {
    const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
    if (match) {
      const start = match[1] ? Number.parseInt(match[1], 10) : 0;
      const end = match[2] ? Math.min(Number.parseInt(match[2], 10), total - 1) : total - 1;
      if (
        Number.isFinite(start) &&
        Number.isFinite(end) &&
        start >= 0 &&
        start <= end &&
        end < total
      ) {
        const slice = audio.slice(start, end + 1);
        const body = new Blob([slice], { type: "audio/mpeg" });
        return new NextResponse(body, {
          status: 206,
          headers: {
            "Content-Type": "audio/mpeg",
            "Content-Length": String(slice.byteLength),
            "Content-Range": `bytes ${start}-${end}/${total}`,
            "Accept-Ranges": "bytes",
            "Cache-Control": "public, max-age=86400, immutable",
            "X-Content-Type-Options": "nosniff",
          },
        });
      }
    }
  }

  const body = new Blob([audio.slice()], { type: "audio/mpeg" });
  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Content-Length": String(total),
      "Accept-Ranges": "bytes",
      "Cache-Control": "public, max-age=86400, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
