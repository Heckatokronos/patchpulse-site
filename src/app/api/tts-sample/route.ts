import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/shared/lib/rate-limit";

export const dynamic = "force-dynamic";

type SampleVoiceKey = "ru-male" | "ru-female" | "en-male" | "en-female";

interface VoiceSampleSpec {
  edgeVoice: string;
  text: string;
}

const VOICE_SAMPLES: Record<SampleVoiceKey, VoiceSampleSpec> = {
  "ru-male": {
    edgeVoice: "ru-RU-DmitryNeural",
    text: "Привет! Я Патч Пульс. Озвучу твои сообщения в голосовом канале, пока микрофон выключен.",
  },
  "ru-female": {
    edgeVoice: "ru-RU-SvetlanaNeural",
    text: "Привет! Если микрофон сел, просто напиши мне в личку, и я всё зачитаю в канале.",
  },
  "en-male": {
    edgeVoice: "en-US-ChristopherNeural",
    text: "Hey! I'm PatchPulse. Send me a DM and I'll speak your messages right in voice chat.",
  },
  "en-female": {
    edgeVoice: "en-US-JennyNeural",
    text: "Hi there! Mic muted? Just message me privately and I'll read your callouts in voice.",
  },
};

const MAX_AUDIO_BYTES = 256 * 1024;
const FETCH_TIMEOUT_MS = 22_000;

const audioCache = new Map<SampleVoiceKey, Uint8Array>();
const inFlight = new Map<SampleVoiceKey, Promise<Uint8Array | null>>();

function isSampleVoiceKey(raw: string | null): raw is SampleVoiceKey {
  return raw === "ru-male" || raw === "ru-female" || raw === "en-male" || raw === "en-female";
}

function isLoopbackUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return false;
    const host = parsed.hostname.toLowerCase();
    return host === "127.0.0.1" || host === "localhost" || host === "::1" || host === "[::1]";
  } catch {
    return false;
  }
}

function extractClientKey(req: NextRequest): string {
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return `tts:${realIp.slice(0, 64)}`;
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  if (forwarded) return `tts:${forwarded.slice(0, 64)}`;
  return "tts:anonymous";
}

async function fetchSampleFromDaemon(key: SampleVoiceKey): Promise<Uint8Array | null> {
  const daemonUrl = (process.env.TTS_DAEMON_URL ?? "http://127.0.0.1:8765/tts").trim();
  if (!isLoopbackUrl(daemonUrl)) {
    console.error("[tts-sample] Rejected non-loopback TTS_DAEMON_URL:", daemonUrl);
    return null;
  }

  const spec = VOICE_SAMPLES[key];
  const payload = JSON.stringify({
    text: spec.text,
    voice: spec.edgeVoice,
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

async function getCachedSample(key: SampleVoiceKey): Promise<Uint8Array | null> {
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
  if (!isSampleVoiceKey(voiceParam)) {
    return NextResponse.json(
      { error: "invalid_voice" },
      { status: 400, headers: { "X-Content-Type-Options": "nosniff" } },
    );
  }

  const limit = checkRateLimit(extractClientKey(req));
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "rate_limited" },
      {
        status: 429,
        headers: {
          "Retry-After": String(limit.retryAfterSecs),
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      },
    );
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
      if (Number.isFinite(start) && Number.isFinite(end) && start >= 0 && start <= end && end < total) {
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
