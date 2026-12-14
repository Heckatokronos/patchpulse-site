"use client";

import React, { useState } from "react";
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
    <button type="button" className="action-btn action-outline" onClick={handleCopy}>
      {label}
    </button>
  );
}
