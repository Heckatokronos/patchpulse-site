"use client";

import React, { useState } from "react";
import Button from "@mui/material/Button";
import { DISCORD_INVITE_URL } from "@/shared";

export function CopyInviteButton() {
  const [label, setLabel] = useState("Скопировать ссылку");

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(DISCORD_INVITE_URL);
      setLabel("Скопировано ✓");
      setTimeout(() => setLabel("Скопировать ссылку"), 1800);
    } catch {
      setLabel("Не удалось скопировать");
    }
  }

  return (
    <Button
      variant="outlined"
      onClick={handleCopy}
      sx={{
        borderColor: "var(--pp-line-hi)",
        color: "text.primary",
        px: 2,
        py: 1,
        fontSize: "0.86rem",
        "&:hover": {
          borderColor: "#3d4760",
          bgcolor: "var(--pp-panel)",
        },
      }}
    >
      {label}
    </Button>
  );
}
