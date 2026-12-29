"use client";

import { useEffect, useRef, useState } from "react";

export const STORY_DESKTOP_MQ = "(min-width: 961px) and (min-height: 681px)";
export const STORY_MOBILE_MQ = "(max-width: 960px)";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches);
}

export function getScrollBehavior(): ScrollBehavior {
  return prefersReducedMotion() ? "auto" : "smooth";
}

export function isStickyStoryViewport(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.(STORY_DESKTOP_MQ).matches);
}

export function isMobileStoryViewport(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.matchMedia?.(STORY_MOBILE_MQ).matches);
}

interface RevealOnceOptions {
  threshold?: number;
  rootMargin?: string;
}

/**
 * Единый хук однократного появления элемента при попадании во viewport
 * с мгновенным показом при prefers-reduced-motion или отсутствии IntersectionObserver.
 */
export function useRevealOnce<T extends Element>({
  threshold = 0.01,
  rootMargin,
}: RevealOnceOptions = {}) {
  const ref = useRef<T | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined" || prefersReducedMotion()) {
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
      rootMargin ? { threshold, rootMargin } : { threshold },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin]);

  return { ref, revealed };
}
