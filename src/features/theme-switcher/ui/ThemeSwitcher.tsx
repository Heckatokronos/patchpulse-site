"use client";

import React, { useCallback, useState } from "react";
import dynamic from "next/dynamic";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import { useLocale } from "@/shared/lib/i18n";

const ThemePopover = dynamic(
  () => import("./ThemePopover").then((mod) => mod.ThemePopover),
  { ssr: false },
);

export function ThemeSwitcher() {
  const { t } = useLocale();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const open = Boolean(anchorEl);

  const handleClose = useCallback(() => {
    setAnchorEl(null);
  }, []);

  return (
    <>
      <IconButton
        size="small"
        onClick={(e) => setAnchorEl(e.currentTarget)}
        aria-label={t.theme.buttonAria}
        aria-expanded={open ? "true" : undefined}
        sx={{
          width: 34,
          height: 34,
          borderRadius: "999px",
          bgcolor: "var(--pp-panel)",
          "&:hover": {
            bgcolor: "var(--pp-primary-container)",
          },
        }}
      >
        <Box
          component="span"
          sx={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            bgcolor: "primary.main",
            boxShadow: "0 0 0 2px var(--pp-canvas), 0 0 0 3px var(--pp-line-hi)",
            display: "block",
          }}
        />
      </IconButton>

      {open && <ThemePopover anchorEl={anchorEl} onClose={handleClose} />}
    </>
  );
}
