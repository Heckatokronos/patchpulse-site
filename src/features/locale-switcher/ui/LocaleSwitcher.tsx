"use client";

import React from "react";
import Button from "@mui/material/Button";
import { useLocale } from "@/shared/lib/i18n";

export function LocaleSwitcher() {
  const { locale, setLocale } = useLocale();
  const next = locale === "ru" ? "en" : "ru";

  return (
    <Button
      size="small"
      variant="text"
      onClick={() => setLocale(next)}
      aria-label={locale === "ru" ? "Switch language to English" : "Переключить язык на русский"}
      sx={{
        minWidth: 40,
        height: 34,
        px: 1.25,
        fontFamily: "var(--pp-font-mono), monospace",
        fontSize: "0.74rem",
        fontWeight: 600,
        bgcolor: "var(--pp-panel)",
        color: "text.secondary",
        "&:hover": {
          bgcolor: "var(--pp-primary-container)",
          color: "var(--pp-on-primary-container)",
        },
      }}
    >
      {locale.toUpperCase()}
    </Button>
  );
}
