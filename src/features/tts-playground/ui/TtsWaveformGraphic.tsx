"use client";

import React, { useId } from "react";

interface TtsWaveformGraphicProps {
  playState: "idle" | "loading" | "playing";
  progress: number;
  ariaLabel: string;
}

const LEFT_BARS = [
  { x: 64, h: 24, delay: "0ms" },
  { x: 78, h: 42, delay: "90ms" },
  { x: 92, h: 18, delay: "180ms" },
  { x: 106, h: 36, delay: "270ms" },
  { x: 120, h: 52, delay: "140ms" },
  { x: 134, h: 26, delay: "220ms" },
  { x: 148, h: 40, delay: "60ms" },
  { x: 162, h: 22, delay: "300ms" },
  { x: 176, h: 32, delay: "160ms" },
] as const;

const RIGHT_BARS = [
  { x: 420, h: 30, delay: "120ms" },
  { x: 434, h: 46, delay: "240ms" },
  { x: 448, h: 20, delay: "60ms" },
  { x: 462, h: 40, delay: "200ms" },
  { x: 476, h: 50, delay: "320ms" },
  { x: 490, h: 28, delay: "100ms" },
  { x: 504, h: 38, delay: "260ms" },
  { x: 518, h: 22, delay: "150ms" },
  { x: 532, h: 16, delay: "40ms" },
] as const;

export function TtsWaveformGraphic({
  playState,
  progress,
  ariaLabel,
}: TtsWaveformGraphicProps) {
  const gradId = useId();
  const clampedProgress = Math.min(1, Math.max(0, Number.isFinite(progress) ? progress : 0));
  const barOpacity = playState === "playing" ? 0.62 : 0.28;

  return (
    <div className="tts-wave" data-state={playState} role="img" aria-label={ariaLabel}>
      <svg
        className="tts-wave-svg"
        viewBox="0 0 600 92"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--pp-teal)" stopOpacity="0" />
            <stop offset="22%" stopColor="var(--pp-teal)" stopOpacity="0.95" />
            <stop offset="52%" stopColor="var(--pp-ink)" stopOpacity="0.9" />
            <stop offset="80%" stopColor="var(--pp-gold)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="var(--pp-gold)" stopOpacity="0" />
          </linearGradient>
        </defs>

        <line x1="0" y1="26" x2="600" y2="26" stroke="var(--pp-line)" strokeWidth="1" />
        <line x1="0" y1="46" x2="600" y2="46" stroke="var(--pp-line-hi)" strokeWidth="1" opacity="0.5" />
        <line x1="0" y1="66" x2="600" y2="66" stroke="var(--pp-line)" strokeWidth="1" />

        <g fill="var(--pp-teal)" opacity={barOpacity}>
          {LEFT_BARS.map((bar) => (
            <rect
              key={bar.x}
              className="tts-wave-bar"
              x={bar.x}
              y={46 - bar.h / 2}
              width="5"
              height={bar.h}
              rx="2.5"
              style={{ animationDelay: bar.delay }}
            />
          ))}
        </g>

        <g fill="var(--pp-gold)" opacity={barOpacity}>
          {RIGHT_BARS.map((bar) => (
            <rect
              key={bar.x}
              className="tts-wave-bar"
              x={bar.x}
              y={46 - bar.h / 2}
              width="5"
              height={bar.h}
              rx="2.5"
              style={{ animationDelay: bar.delay }}
            />
          ))}
        </g>

        <path
          d="M 24 46 L 204 46 L 222 46 L 236 30 L 252 64 L 270 20 L 286 68 L 302 32 L 316 46 L 340 46 L 354 34 L 368 58 L 382 26 L 396 56 L 408 46 L 576 46"
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle cx="270" cy="20" r="3.5" fill="var(--pp-teal)" />
        <circle cx="382" cy="26" r="3.5" fill="var(--pp-gold)" />
      </svg>

      <div
        className="tts-wave-progress"
        aria-hidden="true"
        style={{
          transform: `scaleX(${clampedProgress})`,
          opacity: playState === "playing" && clampedProgress > 0 ? 1 : 0,
        }}
      />
    </div>
  );
}
