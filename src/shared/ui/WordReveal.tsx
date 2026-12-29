"use client";

import React, { useEffect, useRef, useState } from "react";

interface WordRevealProps {
  text: string;
  as?: "h2" | "h3" | "p" | "span";
  className?: string;
}

/**
 * Пословное появление заголовков из лёгкого размытия по гайду interior-text-reveal:
 * 520ms cubic-bezier(0.23, 1, 0.32, 1), шаг <= 42ms, полный текст в .sr-only для скринридеров.
 */
export function WordReveal({ text, as = "h2", className }: WordRevealProps) {
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;

    if (
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const words = text.trim().split(/\s+/).filter(Boolean);
  const stepMs = words.length > 1 ? Math.min(42, Math.floor(380 / (words.length - 1))) : 0;
  const Tag = as;

  return (
    <Tag className={className}>
      <span
        ref={hostRef}
        className="word-reveal"
        data-revealed={revealed ? "true" : "false"}
        style={{ "--w-step": `${stepMs}ms` } as React.CSSProperties}
      >
        <span className="sr-only">{text}</span>
        <span aria-hidden="true">
          {words.map((word, idx) => (
            <React.Fragment key={`${idx}-${word}`}>
              <span className="word-reveal-word">
                <span
                  className="word-reveal-unit"
                  style={{ "--w-i": idx } as React.CSSProperties}
                >
                  {word}
                </span>
              </span>
              {idx < words.length - 1 ? " " : null}
            </React.Fragment>
          ))}
        </span>
      </span>
    </Tag>
  );
}
