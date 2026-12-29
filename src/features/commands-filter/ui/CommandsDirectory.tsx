"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Box from "@mui/material/Box";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import { CheckIcon, CloseIcon, CopyIcon, SearchIcon, WordReveal } from "@/shared";
import { useLocale } from "@/shared/lib/i18n";
import {
  BOT_COMMANDS,
  COMMAND_FILTER_KEYS,
  filterCommands,
  type CommandCategory,
} from "../model/commands";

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

export function CommandsDirectory() {
  const { t } = useLocale();
  const [cat, setCat] = useState<CommandCategory>("all");
  const [query, setQuery] = useState("");
  const [tabDir, setTabDir] = useState<1 | -1>(1);
  const [hasSwitched, setHasSwitched] = useState(false);
  const [copiedName, setCopiedName] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const visible = useMemo(
    () => filterCommands(BOT_COMMANDS, cat, query, t.commands.descriptions),
    [cat, query, t.commands.descriptions],
  );

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  function handleCategoryChange(next: CommandCategory) {
    if (next === cat) return;
    setTabDir(
      COMMAND_FILTER_KEYS.indexOf(next) >= COMMAND_FILTER_KEYS.indexOf(cat) ? 1 : -1,
    );
    setHasSwitched(true);
    setCat(next);
  }

  async function handleCopyCommand(cmd: string) {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    try {
      await navigator.clipboard.writeText(cmd);
      setCopiedName(cmd);
      timerRef.current = setTimeout(() => {
        setCopiedName(null);
        timerRef.current = null;
      }, 1600);
    } catch {
      // Clipboard API unavailable (non-HTTPS or blocked) — text remains selectable via .cmd-table
    }
  }

  return (
    <>
      <div className="band-head">
        <div>
          <div className="section-kicker">{t.commands.kicker}</div>
          <WordReveal as="h2" text={t.commands.heading} />
        </div>
        <p>{t.commands.sub}</p>
      </div>

      <div className="cmd-controls">
        <Tabs
          className="cmd-tabs"
          value={cat}
          onChange={(_, next) => handleCategoryChange(next as CommandCategory)}
          variant="scrollable"
          scrollButtons={false}
          aria-label={t.commands.filterAria}
          sx={{
            maxWidth: "100%",
            minWidth: 0,
            bgcolor: "var(--pp-panel)",
            p: "4px",
            borderRadius: "999px",
            "& .MuiTabs-flexContainer": { gap: 0.5 },
            "& .MuiTab-root": {
              border: "none",
              px: 1.75,
              py: 0.65,
              fontSize: "0.82rem",
              borderRadius: "999px",
              transition: "background-color 150ms ease, color 150ms ease",
              "&.Mui-selected": {
                bgcolor: "var(--pp-primary-container)",
                color: "var(--pp-on-primary-container)",
              },
            },
          }}
        >
          {COMMAND_FILTER_KEYS.map((key) => (
            <Tab
              key={key}
              id={`cmd-tab-${key}`}
              aria-controls="cmd-tabpanel"
              value={key}
              label={t.commands.filters[key]}
            />
          ))}
        </Tabs>

        <div className="cmd-search-wrap">
          <span className="cmd-search-icon" aria-hidden="true">
            <SearchIcon size={15} />
          </span>
          <input
            ref={searchInputRef}
            type="search"
            className="cmd-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && query) {
                setQuery("");
              }
            }}
            placeholder={t.commands.searchPlaceholder}
            aria-label={t.commands.searchAria}
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              type="button"
              className="cmd-search-clear"
              onClick={() => {
                setQuery("");
                searchInputRef.current?.focus();
              }}
              aria-label={t.commands.searchClearAria}
            >
              <CloseIcon size={14} />
            </button>
          )}
        </div>
      </div>

      <Box component="span" role="status" aria-live="polite" sx={srOnlySx}>
        {copiedName ? `${copiedName}: ${t.commands.copiedCmd}` : ""}
      </Box>

      <Box
        className="cmd-table"
        role="tabpanel"
        id="cmd-tabpanel"
        aria-labelledby={`cmd-tab-${cat}`}
        data-allow-copy="true"
      >
        <div
          key={cat}
          className={hasSwitched ? "pp-tab-stage" : undefined}
          style={hasSwitched ? ({ "--tab-dir": tabDir } as React.CSSProperties) : undefined}
        >
          {visible.length === 0 ? (
            <p className="cmd-empty" role="status">
              {t.commands.searchEmpty}
            </p>
          ) : (
            <div className={visible.length === 1 ? "cmd-grid is-single" : "cmd-grid"}>
              {visible.map((c) => {
                const isCopied = copiedName === c.name;
                return (
                  <Box className="cmd-row" key={c.name}>
                    <span className="cmd-name-wrap">
                      <span className="cmd-name">{c.name}</span>
                      <IconButton
                        size="small"
                        className="pp-pressable"
                        onClick={() => handleCopyCommand(c.name)}
                        aria-label={`${t.commands.copyCmd} ${c.name}`}
                        title={isCopied ? t.commands.copiedCmd : `${t.commands.copyCmd} ${c.name}`}
                        sx={{
                          width: 26,
                          height: 26,
                          color: isCopied ? "var(--pp-ok)" : "text.disabled",
                          borderRadius: "7px",
                          "&:hover": {
                            color: isCopied ? "var(--pp-ok)" : "text.primary",
                            bgcolor: "var(--pp-panel-hi)",
                          },
                        }}
                      >
                        <span
                          className="pp-copy-stack"
                          data-copied={isCopied ? "true" : "false"}
                          aria-hidden="true"
                        >
                          <span data-face="idle">
                            <CopyIcon size={13} />
                          </span>
                          <span data-face="copied">
                            <CheckIcon size={13} />
                          </span>
                        </span>
                      </IconButton>
                    </span>
                    <Chip
                      size="small"
                      label={t.commands.roles[c.roleKey]}
                      variant="outlined"
                      sx={{
                        height: 22,
                        width: "fit-content",
                        fontSize: "0.72rem",
                        borderColor:
                          c.roleKey === "admin" ? "rgba(240, 82, 82, 0.42)" : "var(--pp-line-hi)",
                        color: c.roleKey === "admin" ? "var(--pp-err)" : "text.disabled",
                      }}
                    />
                    <span className="cmd-desc">{t.commands.descriptions[c.name] ?? ""}</span>
                  </Box>
                );
              })}
            </div>
          )}
        </div>
      </Box>
    </>
  );
}
