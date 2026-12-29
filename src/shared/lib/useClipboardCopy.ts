"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type ClipboardCopyStatus = "idle" | "copied" | "error";

/**
 * Единый хук копирования текста в буфер с авто-сбросом статуса и очисткой таймера при размонтировании.
 * Поддерживает как одиночные кнопки (SetupCopyChip, CopyInviteButton), так и списки по ключу (CommandsDirectory).
 */
export function useClipboardCopy(resetMs = 1800) {
  const [status, setStatus] = useState<ClipboardCopyStatus>("idle");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const copy = useCallback(
    async (text: string, key = text): Promise<boolean> => {
      clearTimer();
      try {
        await navigator.clipboard.writeText(text);
        setStatus("copied");
        setCopiedKey(key);
        timerRef.current = setTimeout(() => {
          setStatus("idle");
          setCopiedKey(null);
          timerRef.current = null;
        }, resetMs);
        return true;
      } catch {
        setStatus("error");
        setCopiedKey(null);
        return false;
      }
    },
    [clearTimer, resetMs],
  );

  return { status, copiedKey, copy };
}
