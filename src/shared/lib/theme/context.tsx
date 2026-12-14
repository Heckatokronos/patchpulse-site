"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import {
  buildMaterialYouTokens,
  detectBrowserAccentHex,
  isValidHexColor,
  resolveSeedHex,
  tokensToCssVars,
  type MaterialYouTokens,
  type ResolvedThemeMode,
  type ThemeModePref,
  type ThemePrefs,
  type ThemeSeedId,
} from "./material-you";

interface ThemeSettingsContextValue {
  prefs: ThemePrefs;
  resolvedMode: ResolvedThemeMode;
  systemAccentHex: string | null;
  activeSeedHex: string;
  tokens: MaterialYouTokens;
  setMode: (mode: ThemeModePref) => void;
  setSeedId: (seedId: ThemeSeedId) => void;
  setCustomHex: (hex: string) => void;
}

const ThemeSettingsContext = createContext<ThemeSettingsContextValue | null>(null);

function writeCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=31536000; SameSite=Lax`;
}

export function MaterialYouProvider({
  initialPrefs,
  children,
}: {
  initialPrefs: ThemePrefs;
  children: React.ReactNode;
}) {
  const [prefs, setPrefs] = useState<ThemePrefs>(initialPrefs);
  const [systemPrefersLight, setSystemPrefersLight] = useState(false);
  const [systemAccentHex, setSystemAccentHex] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const syncColorScheme = () => setSystemPrefersLight(mq.matches);
    const syncAccent = () => setSystemAccentHex(detectBrowserAccentHex());

    syncColorScheme();
    syncAccent();

    mq.addEventListener("change", syncColorScheme);
    window.addEventListener("focus", syncAccent);
    const onVisibility = () => {
      if (document.visibilityState === "visible") syncAccent();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      mq.removeEventListener("change", syncColorScheme);
      window.removeEventListener("focus", syncAccent);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  const resolvedMode: ResolvedThemeMode =
    prefs.mode === "system" ? (systemPrefersLight ? "light" : "dark") : prefs.mode;

  const { hex: activeSeedHex, isDefaultPatchPulse } = useMemo(
    () => resolveSeedHex(prefs, systemAccentHex),
    [prefs, systemAccentHex],
  );

  const tokens = useMemo(
    () => buildMaterialYouTokens(activeSeedHex, resolvedMode, isDefaultPatchPulse),
    [activeSeedHex, resolvedMode, isDefaultPatchPulse],
  );

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedMode;
    const vars = tokensToCssVars(tokens);
    for (const [key, val] of Object.entries(vars)) {
      root.style.setProperty(key, val);
    }

    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = tokens.canvas;
  }, [tokens, resolvedMode]);

  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: tokens.mode,
          background: {
            default: tokens.canvas,
            paper: tokens.panel,
          },
          primary: {
            main: tokens.primary,
            contrastText: tokens.onPrimary,
          },
          secondary: {
            main: tokens.secondary,
            contrastText: tokens.onSecondary,
          },
          success: {
            main: "#248046",
            contrastText: "#f2f3f5",
          },
          error: {
            main: "#da373c",
            contrastText: "#f2f3f5",
          },
          text: {
            primary: tokens.ink,
            secondary: tokens.inkSoft,
            disabled: tokens.inkFaint,
          },
          divider: tokens.line,
        },
        shape: {
          borderRadius: 10,
        },
        typography: {
          fontFamily:
            'var(--pp-font-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
          button: {
            textTransform: "none",
            fontWeight: 500,
          },
        },
        components: {
          MuiCssBaseline: {
            styleOverrides: {
              html: {
                scrollBehavior: "smooth",
              },
              body: {
                backgroundColor: tokens.canvas,
                color: tokens.ink,
                overflowX: "clip",
                transition: "background-color 0.2s ease, color 0.2s ease",
              },
            },
          },
          MuiPaper: {
            defaultProps: {
              elevation: 0,
            },
            styleOverrides: {
              root: {
                backgroundImage: "none",
              },
            },
          },
          MuiButton: {
            defaultProps: {
              disableElevation: true,
            },
            styleOverrides: {
              root: {
                borderRadius: 8,
                whiteSpace: "nowrap",
              },
            },
          },
          MuiChip: {
            styleOverrides: {
              root: {
                borderRadius: 6,
                fontWeight: 500,
              },
            },
          },
          MuiTabs: {
            styleOverrides: {
              root: {
                minHeight: 32,
              },
              indicator: {
                display: "none",
              },
            },
          },
          MuiTab: {
            styleOverrides: {
              root: {
                minHeight: 30,
                minWidth: "auto",
                padding: "4px 10px",
                borderRadius: 6,
                fontSize: "0.75rem",
                color: tokens.inkSoft,
                "&.Mui-selected": {
                  backgroundColor: tokens.panelHi,
                  color: tokens.ink,
                },
              },
            },
          },
          MuiDialog: {
            styleOverrides: {
              paper: {
                backgroundColor: tokens.panel,
                border: `1px solid ${tokens.lineHi}`,
                borderRadius: 12,
              },
            },
          },
          MuiPopover: {
            styleOverrides: {
              paper: {
                backgroundColor: tokens.panel,
                border: `1px solid ${tokens.lineHi}`,
                borderRadius: 12,
              },
            },
          },
          MuiAccordion: {
            defaultProps: {
              disableGutters: true,
              elevation: 0,
            },
            styleOverrides: {
              root: {
                backgroundColor: "transparent",
                "&::before": { display: "none" },
              },
            },
          },
        },
      }),
    [tokens],
  );

  const setMode = (mode: ThemeModePref) => {
    setPrefs((prev) => ({ ...prev, mode }));
    writeCookie("pp-theme-mode", mode);
  };

  const setSeedId = (seedId: ThemeSeedId) => {
    setPrefs((prev) => ({ ...prev, seedId }));
    writeCookie("pp-theme-seed", seedId);
  };

  const setCustomHex = (hex: string) => {
    if (!isValidHexColor(hex)) return;
    setPrefs((prev) => ({ ...prev, seedId: "custom", customHex: hex }));
    writeCookie("pp-theme-seed", "custom");
    writeCookie("pp-theme-hex", hex);
  };

  const value = useMemo<ThemeSettingsContextValue>(
    () => ({
      prefs,
      resolvedMode,
      systemAccentHex,
      activeSeedHex,
      tokens,
      setMode,
      setSeedId,
      setCustomHex,
    }),
    [prefs, resolvedMode, systemAccentHex, activeSeedHex, tokens],
  );

  return (
    <ThemeSettingsContext.Provider value={value}>
      <ThemeProvider theme={muiTheme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeSettingsContext.Provider>
  );
}

export function useThemeSettings(): ThemeSettingsContextValue {
  const ctx = useContext(ThemeSettingsContext);
  if (!ctx) {
    throw new Error("useThemeSettings must be used inside MaterialYouProvider");
  }
  return ctx;
}
