"use client";

import React from "react";
import { useRevealOnce } from "../lib/motion";

interface ScrollRevealProps {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}

export function ScrollReveal({ children, className, delayMs = 0 }: ScrollRevealProps) {
  const { ref, revealed } = useRevealOnce<HTMLDivElement>({
    threshold: 0.01,
    rootMargin: "0px 0px -24px 0px",
  });

  return (
    <div
      ref={ref}
      className={className ? `scroll-reveal ${className}` : "scroll-reveal"}
      data-revealed={revealed ? "true" : "false"}
      style={delayMs > 0 ? ({ "--sr-delay": `${delayMs}ms` } as React.CSSProperties) : undefined}
    >
      {children}
    </div>
  );
}
