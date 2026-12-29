"use client";

import React, { useEffect, useId, useRef } from "react";
import { computeSpectrumBars } from "../model/audioVisualizer";

interface TtsWaveformGraphicProps {
  playState: "idle" | "loading" | "playing";
  progress: number;
  ariaLabel: string;
  analyser?: AnalyserNode | null;
}

const BAR_COUNT = 32;
const MAX_BAR_H = 74;

const REST_BARS = Array.from({ length: BAR_COUNT }, (_, i) => {
  const center = (BAR_COUNT - 1) / 2;
  const dist = Math.abs(i - center) / center;
  const harmonic = Math.abs(Math.sin(i * 0.78 + 0.6));
  const restScale = Number((0.18 + (1 - dist * 0.55) * (0.14 + harmonic * 0.24)).toFixed(3));
  const x = Math.round(30 + i * 17.2);
  const delay = `${(i % 8) * 70}ms`;
  return { x, restScale, delay };
});

export function TtsWaveformGraphic({
  playState,
  progress,
  ariaLabel,
  analyser = null,
}: TtsWaveformGraphicProps) {
  const gradId = useId();
  const waveRef = useRef<HTMLDivElement | null>(null);
  const barRefs = useRef<(SVGRectElement | null)[]>([]);
  const clampedProgress = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));

  useEffect(() => {
    const host = waveRef.current;
    if (!host) return;

    const resetBars = () => {
      host.style.setProperty("--tts-energy", "0");
      host.dataset.reactive = "css";
      for (let i = 0; i < BAR_COUNT; i += 1) {
        const rect = barRefs.current[i];
        const rest = REST_BARS[i]?.restScale ?? 0.2;
        if (rect) {
          rect.style.transform = `scaleY(${rest})`;
        }
      }
    };

    if (playState !== "playing") {
      resetBars();
      return;
    }

    const reducedMotion = Boolean(
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
    );
    if (reducedMotion || !analyser) {
      host.dataset.reactive = "css";
      host.style.setProperty("--tts-energy", "0.4");
      return;
    }

    const bins = new Uint8Array(analyser.frequencyBinCount);
    let rafId = 0;
    let sawLiveSignal = false;

    const tick = () => {
      analyser.getByteFrequencyData(bins);
      const { bars, energy } = computeSpectrumBars(bins, BAR_COUNT);
      if (energy > 0.015) {
        sawLiveSignal = true;
      }
      if (sawLiveSignal) {
        host.dataset.reactive = "live";
        host.style.setProperty("--tts-energy", energy.toFixed(3));
        for (let i = 0; i < BAR_COUNT; i += 1) {
          const rect = barRefs.current[i];
          if (rect) {
            rect.style.transform = `scaleY(${(bars[i] ?? 0.14).toFixed(3)})`;
          }
        }
      } else {
        host.dataset.reactive = "css";
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
      resetBars();
    };
  }, [playState, analyser]);

  const isActive = playState === "playing" || playState === "loading";
  const barOpacity = playState === "playing" ? 0.94 : playState === "loading" ? 0.52 : 0;
  const showProgress = playState === "playing" && clampedProgress > 0;

  return (
    <div
      ref={waveRef}
      className="tts-wave"
      data-state={playState}
      data-reactive="css"
      role="img"
      aria-label={ariaLabel}
    >
      <div className="tts-wave-halo" aria-hidden="true" />

      <svg
        className="tts-wave-svg"
        viewBox="0 0 600 112"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--pp-teal)" stopOpacity="0.45" />
            <stop offset="28%" stopColor="var(--pp-teal)" stopOpacity="1" />
            <stop offset="54%" stopColor="var(--pp-ink)" stopOpacity="0.92" />
            <stop offset="78%" stopColor="var(--pp-gold)" stopOpacity="0.95" />
            <stop offset="100%" stopColor="var(--pp-gold)" stopOpacity="0.45" />
          </linearGradient>
        </defs>

        <g className="tts-wave-guides" opacity={isActive ? 0.35 : 0.8}>
          <line x1="0" y1="30" x2="600" y2="30" stroke="var(--pp-line)" strokeWidth="1" />
          <line
            x1="0"
            y1="56"
            x2="600"
            y2="56"
            stroke="var(--pp-line-hi)"
            strokeWidth="1"
            opacity="0.55"
          />
          <line x1="0" y1="82" x2="600" y2="82" stroke="var(--pp-line)" strokeWidth="1" />
        </g>

        <g className="tts-wave-bars-group" fill={`url(#${gradId})`} opacity={barOpacity}>
          {REST_BARS.map((bar, idx) => (
            <rect
              key={bar.x}
              ref={(el) => {
                barRefs.current[idx] = el;
              }}
              className="tts-wave-bar"
              x={bar.x}
              y={56 - MAX_BAR_H / 2}
              width="7"
              height={MAX_BAR_H}
              rx="3.5"
              style={{
                transform: `scaleY(${bar.restScale})`,
                animationDelay: bar.delay,
              }}
            />
          ))}
        </g>

        <g className="tts-wave-idle-sig" data-hidden={isActive ? "true" : "false"}>
          <path
            d="M 18 56 L 208 56 L 226 56 L 240 36 L 256 76 L 274 22 L 292 84 L 308 38 L 322 56 L 346 56 L 360 40 L 376 70 L 390 28 L 404 68 L 418 56 L 582 56"
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="274" cy="22" r="3.5" fill="var(--pp-teal)" />
          <circle cx="390" cy="28" r="3.5" fill="var(--pp-gold)" />
        </g>
      </svg>

      <div
        className="tts-wave-playhead-track"
        aria-hidden="true"
        style={{
          transform: `translateX(${clampedProgress * 100}%)`,
          opacity: showProgress ? 1 : 0,
        }}
      >
        <span className="tts-wave-playhead" />
      </div>

      <div
        className="tts-wave-progress"
        aria-hidden="true"
        style={{
          transform: `scaleX(${clampedProgress})`,
          opacity: showProgress ? 1 : 0,
        }}
      />
    </div>
  );
}
