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
      variant="outlined"
      onClick={() => setLocale(next)}
      aria-label={locale === "ru" ? "Switch language to English" : "Переключить язык на русский"}
      sx={{
        minWidth: 40,
        px: 1,
        py: 0.55,
        fontFamily: "var(--pp-font-mono), monospace",
        fontSize: "0.74rem",
        fontWeight: 600,
        borderColor: "var(--pp-line-hi)",
        color: "text.secondary",
        "&:hover": {
          borderColor: "primary.main",
          color: "text.primary",
          bgcolor: "var(--pp-panel)",
        },
      }}
    >
      {locale.toUpperCase()}
    </Button>
  );
}
