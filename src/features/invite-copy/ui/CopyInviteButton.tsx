"use client";

import React, { useEffect, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import { CheckIcon, CopyIcon, DISCORD_INVITE_URL } from "@/shared";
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
        className="pp-pressable"
        onClick={handleCopy}
        sx={{
          borderColor:
            status === "copied"
              ? "rgba(94, 225, 138, 0.45)"
              : status === "error"
                ? "rgba(255, 123, 123, 0.45)"
                : "rgba(255,255,255,0.22)",
          color: "#edf0f5",
          px: 2,
          py: 1,
          fontSize: "0.86rem",
          "&:hover": {
            borderColor:
              status === "copied"
                ? "rgba(94, 225, 138, 0.65)"
                : "rgba(255,255,255,0.4)",
            bgcolor: "rgba(255,255,255,0.08)",
          },
        }}
      >
        <span className="pp-copy-stack" data-state={status}>
          <span data-face="idle" aria-hidden={status !== "idle"}>
            <CopyIcon size={14} />
            <span>{t.install.copyBtn}</span>
          </span>
          <span data-face="copied" aria-hidden={status !== "copied"} style={{ color: "#5ee18a" }}>
            <CheckIcon size={14} />
            <span>{t.install.copiedBtn}</span>
          </span>
          <span data-face="error" aria-hidden={status !== "error"} style={{ color: "#ff7b7b" }}>
            <span>{t.install.copyErrBtn}</span>
          </span>
        </span>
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
