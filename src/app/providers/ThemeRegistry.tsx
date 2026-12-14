"use client";

import React from "react";
import { LocaleProvider, type Locale } from "@/shared/lib/i18n";
import { MaterialYouProvider, type ThemePrefs } from "@/shared/lib/theme";

interface ThemeRegistryProps {
  initialLocale: Locale;
  initialThemePrefs: ThemePrefs;
  children: React.ReactNode;
}

export function ThemeRegistry({
  initialLocale,
  initialThemePrefs,
  children,
}: ThemeRegistryProps) {
  return (
    <LocaleProvider initialLocale={initialLocale}>
      <MaterialYouProvider initialPrefs={initialThemePrefs}>{children}</MaterialYouProvider>
    </LocaleProvider>
  );
}
