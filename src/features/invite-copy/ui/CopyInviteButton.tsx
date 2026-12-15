"use client";

import React, { useEffect, useRef, useState } from "react";
import Button from "@mui/material/Button";
import { DISCORD_INVITE_URL } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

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
    <Button
      variant="outlined"
      onClick={handleCopy}
      sx={{
        borderColor: "rgba(255,255,255,0.16)",
        color: "#edf0f5",
        px: 2,
        py: 1,
        fontSize: "0.86rem",
        "&:hover": {
          borderColor: "rgba(255,255,255,0.34)",
          bgcolor: "rgba(255,255,255,0.06)",
        },
      }}
    >
      {label}
    </Button>
  );
}
