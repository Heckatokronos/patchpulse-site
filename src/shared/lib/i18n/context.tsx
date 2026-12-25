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
import { writeClientCookie } from "../cookies";
import type { Dictionary, Locale } from "./types";

interface LocaleContextValue {
  locale: Locale;
  t: Dictionary;
  setLocale: (next: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

const loadedDicts: Partial<Record<Locale, Dictionary>> = {};

async function loadDictionary(locale: Locale): Promise<Dictionary> {
  const cached = loadedDicts[locale];
  if (cached) return cached;
  const dict =
    locale === "ru"
      ? (await import("./locales/ru")).ruDictionary
      : (await import("./locales/en")).enDictionary;
  loadedDicts[locale] = dict;
  return dict;
}

export function LocaleProvider({
  initialLocale,
  initialDictionary,
  children,
}: {
  initialLocale: Locale;
  initialDictionary: Dictionary;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<{ locale: Locale; dict: Dictionary }>(() => ({
    locale: initialLocale,
    dict: initialDictionary,
  }));
  const seqRef = useRef(0);
  const activeLocaleRef = useRef<Locale>(initialLocale);
  activeLocaleRef.current = state.locale;

  useEffect(() => {
    loadedDicts[initialLocale] = initialDictionary;
  }, [initialLocale, initialDictionary]);

  useEffect(() => {
    document.documentElement.lang = state.locale;
    document.title = state.dict.meta.title;
  }, [state]);

  const setLocale = useCallback((next: Locale) => {
    const prevLocale = activeLocaleRef.current;
    writeClientCookie("pp-locale", next);
    const cached = loadedDicts[next];
    if (cached) {
      seqRef.current += 1;
      setState({ locale: next, dict: cached });
      return;
    }

    const seq = ++seqRef.current;
    void loadDictionary(next)
      .then((dict) => {
        if (seqRef.current === seq) {
          setState({ locale: next, dict });
        }
      })
      .catch(() => {
        if (seqRef.current === seq) {
          writeClientCookie("pp-locale", prevLocale);
        }
      });
  }, []);

  const value = useMemo<LocaleContextValue>(
    () => ({
      locale: state.locale,
      t: state.dict,
      setLocale,
    }),
    [state, setLocale],
  );

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used inside LocaleProvider");
  }
  return ctx;
}
