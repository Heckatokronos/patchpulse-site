"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocale, type Locale } from "@/shared/lib/i18n";
import type { PublicOverview } from "./types";

export type OverviewRefreshResult = "ok" | "stale" | "rate_limited" | "error" | "network";

interface OverviewContextValue {
  overview: PublicOverview;
  overviewLocale: Locale;
  clockUnix: number;
  localeSyncError: boolean;
  retryLocaleSync: () => void;
  refresh: () => Promise<OverviewRefreshResult>;
}

const OverviewContext = createContext<OverviewContextValue | null>(null);

interface OverviewProviderProps {
  initialOverview: PublicOverview;
  children: React.ReactNode;
}

export function OverviewProvider({ initialOverview, children }: OverviewProviderProps) {
  const { locale } = useLocale();
  const [state, setState] = useState<{ locale: Locale; data: PublicOverview }>(() => ({
    locale,
    data: initialOverview,
  }));
  // Опорное время SSR для первого рендера исключает расхождение гидратации React #418
  const [clockUnix, setClockUnix] = useState<number>(initialOverview.fetched_at_unix);
  const [localeSyncError, setLocaleSyncError] = useState(false);

  const activeLocaleRef = useRef<Locale>(locale);
  activeLocaleRef.current = locale;

  const loadedLocaleRef = useRef<Locale>(locale);
  const requestSeqRef = useRef(0);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const syncClock = () => setClockUnix(Math.floor(Date.now() / 1000));
    syncClock();
    const id = setInterval(syncClock, 15_000);
    return () => clearInterval(id);
  }, []);

  const fetchOverview = useCallback(
    async (targetLocale: Locale, fresh: boolean): Promise<OverviewRefreshResult> => {
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
      const controller = new AbortController();
      controllerRef.current = controller;
      const seq = ++requestSeqRef.current;

      try {
        const query = fresh ? `/api/live?locale=${targetLocale}&fresh=1` : `/api/live?locale=${targetLocale}`;
        const res = await fetch(query, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });

        if (seq !== requestSeqRef.current || activeLocaleRef.current !== targetLocale) {
          return "ok";
        }
        if (res.status === 429) {
          return "rate_limited";
        }
        if (!res.ok) {
          return "error";
        }

        const next = (await res.json()) as PublicOverview;
        if (seq !== requestSeqRef.current || activeLocaleRef.current !== targetLocale) {
          return "ok";
        }
        if (!next || !next.bot) {
          return "error";
        }

        loadedLocaleRef.current = targetLocale;
        setLocaleSyncError(false);
        setState((prev) => {
          // Не заменяем более свежий снимок той же локали более старым из кэша
          if (
            prev.locale === targetLocale &&
            prev.data.source === "live" &&
            next.source === "live" &&
            !next.stale &&
            next.fetched_at_unix < prev.data.fetched_at_unix
          ) {
            return prev;
          }
          return { locale: targetLocale, data: next };
        });
        setClockUnix(Math.max(next.fetched_at_unix, Math.floor(Date.now() / 1000)));

        if (next.stale) return "stale";
        return "ok";
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return "ok";
        }
        return "network";
      } finally {
        if (controllerRef.current === controller) {
          controllerRef.current = null;
        }
      }
    },
    [],
  );

  useEffect(() => {
    if (loadedLocaleRef.current === locale) {
      setLocaleSyncError(false);
      return;
    }
    setLocaleSyncError(false);
    void fetchOverview(locale, false).then((result) => {
      if (
        activeLocaleRef.current === locale &&
        (result === "rate_limited" || result === "error" || result === "network")
      ) {
        setLocaleSyncError(true);
      }
    });
  }, [locale, fetchOverview]);

  useEffect(() => {
    return () => {
      controllerRef.current?.abort();
    };
  }, []);

  const retryLocaleSync = useCallback(() => {
    const target = activeLocaleRef.current;
    setLocaleSyncError(false);
    void fetchOverview(target, true).then((result) => {
      if (
        activeLocaleRef.current === target &&
        (result === "rate_limited" || result === "error" || result === "network")
      ) {
        setLocaleSyncError(true);
      }
    });
  }, [fetchOverview]);

  const refresh = useCallback(
    () => fetchOverview(activeLocaleRef.current, true),
    [fetchOverview],
  );

  const value = useMemo<OverviewContextValue>(
    () => ({
      overview: state.data,
      overviewLocale: state.locale,
      clockUnix,
      localeSyncError,
      retryLocaleSync,
      refresh,
    }),
    [state, clockUnix, localeSyncError, retryLocaleSync, refresh],
  );

  return <OverviewContext.Provider value={value}>{children}</OverviewContext.Provider>;
}

export function useOverview(): OverviewContextValue {
  const ctx = useContext(OverviewContext);
  if (!ctx) {
    throw new Error("useOverview must be used inside OverviewProvider");
  }
  return ctx;
}
