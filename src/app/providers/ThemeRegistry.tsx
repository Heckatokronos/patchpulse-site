"use client";

import React, { useEffect } from "react";
import { LocaleProvider, type Dictionary, type Locale } from "@/shared/lib/i18n";
import {
  MaterialYouProvider,
  type ResolvedThemeSurface,
  type ThemePrefs,
} from "@/shared/lib/theme";

interface ThemeRegistryProps {
  initialLocale: Locale;
  initialDictionary: Dictionary;
  initialThemePrefs: ThemePrefs;
  initialPlatformSurface: ResolvedThemeSurface;
  children: React.ReactNode;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable) {
    return true;
  }
  return Boolean(target.closest('a[href], [data-allow-copy="true"]'));
}

function CopySelectionGuard() {
  useEffect(() => {
    const preventIfNotEditable = (e: Event) => {
      if (isEditableTarget(e.target)) return;
      e.preventDefault();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isEditableTarget(e.target)) return;
      if (!(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === "c" || key === "x" || key === "a") {
        e.preventDefault();
      }
    };

    document.addEventListener("copy", preventIfNotEditable);
    document.addEventListener("cut", preventIfNotEditable);
    document.addEventListener("selectstart", preventIfNotEditable);
    document.addEventListener("contextmenu", preventIfNotEditable);
    document.addEventListener("dragstart", preventIfNotEditable);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("copy", preventIfNotEditable);
      document.removeEventListener("cut", preventIfNotEditable);
      document.removeEventListener("selectstart", preventIfNotEditable);
      document.removeEventListener("contextmenu", preventIfNotEditable);
      document.removeEventListener("dragstart", preventIfNotEditable);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return null;
}

export function ThemeRegistry({
  initialLocale,
  initialDictionary,
  initialThemePrefs,
  initialPlatformSurface,
  children,
}: ThemeRegistryProps) {
  return (
    <LocaleProvider initialLocale={initialLocale} initialDictionary={initialDictionary}>
      <MaterialYouProvider
        initialPrefs={initialThemePrefs}
        initialPlatformSurface={initialPlatformSurface}
      >
        <CopySelectionGuard />
        {children}
      </MaterialYouProvider>
    </LocaleProvider>
  );
}
