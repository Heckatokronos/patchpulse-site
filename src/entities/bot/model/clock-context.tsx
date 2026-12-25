"use client";

import React, { createContext, useContext, useEffect, useRef, useState } from "react";

const ClockContext = createContext<number | null>(null);

interface ClockProviderProps {
  minUnix: number;
  children: React.ReactNode;
}

/**
 * Отдельный контекст для 15-секундных тиков относительных меток времени.
 * Изолирует перерендеры таймера от потребителей useOverview() (шапка, hero, фичи, changelog).
 */
export function ClockProvider({ minUnix, children }: ClockProviderProps) {
  // Опорное время SSR для первого рендера исключает расхождение гидратации React #418
  const [clockUnix, setClockUnix] = useState<number>(minUnix);
  const minUnixRef = useRef<number>(minUnix);
  minUnixRef.current = minUnix;

  useEffect(() => {
    const syncClock = () => {
      setClockUnix(Math.max(minUnixRef.current, Math.floor(Date.now() / 1000)));
    };
    syncClock();
    const id = setInterval(syncClock, 15_000);
    return () => clearInterval(id);
  }, []);

  const effectiveUnix = Math.max(clockUnix, minUnix);
  return <ClockContext.Provider value={effectiveUnix}>{children}</ClockContext.Provider>;
}

export function useClockUnix(): number {
  const ctx = useContext(ClockContext);
  if (ctx === null) {
    throw new Error("useClockUnix must be used inside OverviewProvider");
  }
  return ctx;
}
