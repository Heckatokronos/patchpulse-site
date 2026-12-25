"use client";

import React, { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { DISCORD_INVITE_URL } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

const srOnlySx = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
} as const;

export function CopyInviteButton() {
  const { t } = useLocale();
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  async function handleCopy() {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      await navigator.clipboard.writeText(DISCORD_INVITE_URL);
      setStatus("copied");
      timerRef.current = setTimeout(() => {
        setStatus("idle");
        timerRef.current = null;
      }, 1800);
    } catch {
      setStatus("error");
    }
  }

  const label =
    status === "copied"
      ? t.install.copiedBtn
      : status === "error"
        ? t.install.copyErrBtn
        : t.install.copyBtn;

  return (
    <>
      <Button
        variant="outlined"
        onClick={handleCopy}
        sx={{
          borderColor: "rgba(255,255,255,0.22)",
          color: "#edf0f5",
          px: 2,
          py: 1,
          fontSize: "0.86rem",
          "&:hover": {
            borderColor: "rgba(255,255,255,0.4)",
            bgcolor: "rgba(255,255,255,0.08)",
          },
        }}
      >
        {label}
      </Button>
      <Box component="span" role="status" aria-live="polite" sx={srOnlySx}>
        {status !== "idle" ? label : ""}
      </Box>
      {status === "error" && (
        <Box sx={{ width: "100%", mt: 0.75 }} data-allow-copy="true">
          <input
            type="text"
            readOnly
            value={DISCORD_INVITE_URL}
            onFocus={(e) => e.currentTarget.select()}
            aria-label={t.install.copyBtn}
            style={{
              width: "100%",
              padding: "6px 10px",
              borderRadius: "6px",
              border: "1px solid rgba(255,255,255,0.2)",
              background: "rgba(0,0,0,0.28)",
              color: "#edf0f5",
              fontFamily: "var(--pp-font-mono), monospace",
              fontSize: "0.74rem",
            }}
          />
        </Box>
      )}
    </>
  );
}
