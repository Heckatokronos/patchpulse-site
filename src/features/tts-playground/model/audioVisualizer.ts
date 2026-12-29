export interface SpectrumFrame {
  bars: number[];
  energy: number;
}

export interface AudioAnalyserHandle {
  analyser: AnalyserNode;
  cleanup: () => void;
}

/**
 * Преобразует сырые частотные бины Web Audio AnalyserNode в симметричный набор
 * нормализованных высот полос [0.14..1] и общую RMS-энергию речи [0..1].
 */
export function computeSpectrumBars(bins: Uint8Array, barCount: number): SpectrumFrame {
  if (barCount <= 0) {
    return { bars: [], energy: 0 };
  }
  if (bins.length === 0) {
    return { bars: Array.from({ length: barCount }, () => 0.14), energy: 0 };
  }

  const halfSpan = Math.max(1, (barCount - 1) / 2);
  const vocalBinMax = Math.max(1, Math.min(bins.length - 1, 22));
  const bars: number[] = new Array(barCount);

  for (let i = 0; i < barCount; i += 1) {
    const dist = Math.abs(i - (barCount - 1) / 2) / halfSpan;
    const binIdx = Math.min(bins.length - 1, Math.floor(dist * vocalBinMax));
    const raw = (bins[binIdx] ?? 0) / 255;
    const speechBoost = Math.min(1, Math.pow(raw, 0.82) * 1.18);
    const envelope = 1 - dist * 0.34;
    const height = Math.max(0.14, Math.min(1, 0.14 + speechBoost * 0.86 * envelope));
    bars[i] = height;
  }

  const sampleLen = Math.min(bins.length, 24);
  let sumSq = 0;
  for (let i = 0; i < sampleLen; i += 1) {
    const n = (bins[i] ?? 0) / 255;
    sumSq += n * n;
  }
  const energy = Math.max(0, Math.min(1, Math.sqrt(sumSq / Math.max(1, sampleLen))));
  return { bars, energy };
}

/**
 * Форматирует секунды аудио в компактный вид m:ss с защитой от NaN/отрицательных значений.
 */
export function formatAudioTime(secs: number): string {
  if (!Number.isFinite(secs) || secs <= 0) {
    return "0:00";
  }
  const total = Math.floor(secs);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

/**
 * Подключает Web Audio AnalyserNode к same-origin HTMLAudioElement ТОЛЬКО после
 * подтверждения, что AudioContext перешёл в состояние "running".
 * Это исключает беззвучное воспроизведение в Safari/ограниченных браузерах:
 * если AudioContext остался suspended, createMediaElementSource не вызывается
 * и звук идёт нативно через HTMLAudioElement с CSS-волной.
 */
export async function attachAudioAnalyser(
  audio: HTMLAudioElement,
  isCurrent: () => boolean,
): Promise<AudioAnalyserHandle | null> {
  if (typeof window === "undefined") {
    return null;
  }
  const AudioCtx =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    return null;
  }

  let ctx: AudioContext | null = null;
  try {
    ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    if (ctx.state !== "running" || !isCurrent()) {
      void ctx.close().catch(() => {});
      return null;
    }

    const activeCtx = ctx;
    const onStateChange = () => {
      if (activeCtx.state === "suspended" && isCurrent()) {
        void activeCtx.resume().catch(() => {});
      }
    };
    activeCtx.addEventListener("statechange", onStateChange);

    const source = activeCtx.createMediaElementSource(audio);
    const analyser = activeCtx.createAnalyser();
    analyser.fftSize = 64;
    analyser.smoothingTimeConstant = 0.78;
    source.connect(analyser);
    analyser.connect(activeCtx.destination);

    return {
      analyser,
      cleanup: () => {
        activeCtx.removeEventListener("statechange", onStateChange);
        try {
          source.disconnect();
        } catch {
          // ignore disconnect errors during teardown
        }
        try {
          analyser.disconnect();
        } catch {
          // ignore disconnect errors during teardown
        }
        void activeCtx.close().catch(() => {});
      },
    };
  } catch {
    if (ctx) {
      void ctx.close().catch(() => {});
    }
    return null;
  }
}
