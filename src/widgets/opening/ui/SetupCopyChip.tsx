"use client";

import React, { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon, TerminalIcon } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";

const SETUP_COMMAND = "/setup";

const srOnlyStyle: React.CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};

export function SetupCopyChip() {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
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
      await navigator.clipboard.writeText(SETUP_COMMAND);
      setCopyFailed(false);
      setCopied(true);
      timerRef.current = setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1800);
    } catch {
      setCopied(false);
      setCopyFailed(true);
    }
  }

  return (
    <div className="setup-chip-wrap" data-allow-copy="true">
      <button
        type="button"
        className="setup-chip pp-pressable"
        data-allow-copy="true"
        data-copied={copied ? "true" : "false"}
        onClick={handleCopy}
        aria-label={t.opening.setupChipCopyAria}
        title={copied ? t.opening.setupChipCopied : t.opening.setupChipCopyAria}
      >
        <span className="setup-chip-prefix">
          <TerminalIcon size={14} />
        </span>
        <span className="setup-chip-cmd">{SETUP_COMMAND}</span>
        <span className="setup-chip-hint">{t.opening.setupChipHint}</span>
        <span
          className="pp-copy-stack setup-chip-icon"
          data-copied={copied ? "true" : "false"}
          aria-hidden="true"
        >
          <span data-face="idle">
            <CopyIcon size={14} />
          </span>
          <span data-face="copied">
            <CheckIcon size={14} />
          </span>
        </span>
      </button>

      <span role="status" aria-live="polite" style={srOnlyStyle}>
        {copied ? t.opening.setupChipCopied : ""}
      </span>

      {copyFailed && (
        <div style={{ marginTop: 8 }} data-allow-copy="true">
          <input
            type="text"
            readOnly
            value={SETUP_COMMAND}
            onFocus={(e) => e.currentTarget.select()}
            aria-label={t.opening.setupChipCopyAria}
            style={{
              width: 160,
              padding: "4px 8px",
              borderRadius: 6,
              border: "1px solid var(--pp-line-hi)",
              background: "var(--pp-surface-low)",
              color: "var(--pp-ink)",
              fontFamily: "var(--pp-font-mono), monospace",
              fontSize: "0.78rem",
            }}
          />
        </div>
      )}
    </div>
  );
}
