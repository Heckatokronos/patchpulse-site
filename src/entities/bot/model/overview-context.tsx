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

export type OverviewRefreshResult = "ok" | "rate_limited" | "error" | "network";

interface OverviewContextValue {
  overview: PublicOverview;
  overviewLocale: Locale;
  refreshing: boolean;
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
  const [refreshing, setRefreshing] = useState(false);
  const loadedLocaleRef = useRef<Locale>(locale);
  const refreshingRef = useRef(false);

  useEffect(() => {
    if (loadedLocaleRef.current === locale) return;
    loadedLocaleRef.current = locale;
    const controller = new AbortController();

    fetch(`/api/live?locale=${locale}`, {
      method: "GET",
      cache: "no-store",
      signal: controller.signal,
    })
      .then((res) => (res.ok ? (res.json() as Promise<PublicOverview>) : null))
      .then((next) => {
        if (!controller.signal.aborted && next && next.bot) {
          setState({ locale, data: next });
        }
      })
      .catch(() => {});

    return () => {
      controller.abort();
    };
  }, [locale]);

  const refresh = useCallback(async (): Promise<OverviewRefreshResult> => {
    if (refreshingRef.current) return "ok";
    refreshingRef.current = true;
    setRefreshing(true);
    try {
      const res = await fetch(`/api/live?locale=${locale}`, {
        method: "GET",
        cache: "no-store",
      });
      if (res.status === 429) return "rate_limited";
      if (!res.ok) return "error";
      const next = (await res.json()) as PublicOverview;
      if (next && next.bot) {
        setState({ locale, data: next });
      }
      return "ok";
    } catch {
      return "network";
    } finally {
      refreshingRef.current = false;
      setRefreshing(false);
    }
  }, [locale]);

  const value = useMemo<OverviewContextValue>(
    () => ({
      overview: state.data,
      overviewLocale: state.locale,
      refreshing,
      refresh,
    }),
    [state, refreshing, refresh],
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
