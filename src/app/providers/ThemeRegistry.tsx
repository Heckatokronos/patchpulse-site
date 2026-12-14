"use client";

import React from "react";
import { LocaleProvider, type Locale } from "@/shared/lib/i18n";
import {
  MaterialYouProvider,
  type ResolvedThemeSurface,
  type ThemePrefs,
} from "@/shared/lib/theme";

interface ThemeRegistryProps {
  initialLocale: Locale;
  initialThemePrefs: ThemePrefs;
  initialPlatformSurface: ResolvedThemeSurface;
  children: React.ReactNode;
}

export function ThemeRegistry({
  initialLocale,
  initialThemePrefs,
  initialPlatformSurface,
  children,
}: ThemeRegistryProps) {
  return (
    <LocaleProvider initialLocale={initialLocale}>
      <MaterialYouProvider
        initialPrefs={initialThemePrefs}
        initialPlatformSurface={initialPlatformSurface}
      >
        {children}
      </MaterialYouProvider>
    </LocaleProvider>
  );
}
