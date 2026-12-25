"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createTheme, ThemeProvider, type Theme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { writeClientCookie } from "../cookies";
import {
  buildMaterialYouTokens,
  detectBrowserAccentHex,
  detectClientPlatformSurface,
  isValidHexColor,
  resolveSeedHex,
  tokensToCssVars,
  type MaterialYouTokens,
  type ResolvedThemeMode,
  type ResolvedThemeSurface,
  type ThemeModePref,
  type ThemePrefs,
  type ThemeSeedId,
  type ThemeSurfacePref,
} from "./material-you";

interface ThemeSettingsContextValue {
  prefs: ThemePrefs;
  resolvedMode: ResolvedThemeMode;
  resolvedSurface: ResolvedThemeSurface;
  platformSurface: ResolvedThemeSurface;
  systemAccentHex: string | null;
  activeSeedHex: string;
  tokens: MaterialYouTokens;
  setMode: (mode: ThemeModePref) => void;
  setSurface: (surface: ThemeSurfacePref) => void;
  setSeedId: (seedId: ThemeSeedId) => void;
  setCustomHex: (hex: string) => void;
}

const ThemeSettingsContext = createContext<ThemeSettingsContextValue | null>(null);

const MAX_CACHED_THEMES = 24;
const muiThemeCache = new Map<string, Theme>();

function getOrCreateMuiTheme(
  tokens: MaterialYouTokens,
  resolvedSurface: ResolvedThemeSurface,
): Theme {
  const cacheKey = `${tokens.primary}|${tokens.mode}|${resolvedSurface}|${tokens.canvas}`;
  const cached = muiThemeCache.get(cacheKey);
  if (cached) {
    // True LRU: refresh recency order on cache hit
    muiThemeCache.delete(cacheKey);
    muiThemeCache.set(cacheKey, cached);
    return cached;
  }

  const isLiquid = resolvedSurface === "liquid";
  const overlayStyles = isLiquid
    ? {
        backgroundColor: tokens.glassPanelHi,
        backdropFilter: "blur(24px) saturate(185%)",
        WebkitBackdropFilter: "blur(24px) saturate(185%)",
        border: `1px solid ${tokens.glassBorder}`,
        boxShadow: `${tokens.glassShadow}, inset 0 1px 0 ${tokens.glassHighlight}`,
        borderRadius: 28,
      }
    : {
        backgroundColor: tokens.panelHi,
        border: "none",
        boxShadow:
          tokens.mode === "dark"
            ? "0 18px 44px rgba(0, 0, 0, 0.42)"
            : "0 14px 36px rgba(15, 23, 42, 0.12)",
        borderRadius: 28,
      };

  const built = createTheme({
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
      borderRadius: 20,
    },
    typography: {
      fontFamily:
        'var(--pp-font-sans), -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      button: {
        textTransform: "none",
        fontWeight: 600,
        letterSpacing: "-0.01em",
      },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          html: {
            scrollBehavior: "smooth",
          },
          body: {
            backgroundColor: "var(--pp-canvas)",
            color: "var(--pp-ink)",
            overflowX: "clip",
            transition: "background-color 0.25s cubic-bezier(0.2, 0, 0, 1), color 0.2s ease",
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
            borderRadius: 999,
            whiteSpace: "nowrap",
            transition:
              "background-color 0.2s cubic-bezier(0.2, 0, 0, 1), border-color 0.2s ease, transform 0.15s cubic-bezier(0.2, 0, 0, 1)",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            fontWeight: 500,
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          root: {
            minHeight: 36,
          },
          indicator: {
            display: "none",
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            minHeight: 34,
            minWidth: "auto",
            padding: "6px 14px",
            borderRadius: 999,
            fontSize: "0.78rem",
            fontWeight: 500,
            color: "var(--pp-ink-soft)",
            transition: "background-color 0.2s cubic-bezier(0.2, 0, 0, 1), color 0.18s ease",
            "&.Mui-selected": {
              backgroundColor: "var(--pp-primary-container)",
              color: "var(--pp-on-primary-container)",
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: overlayStyles,
        },
      },
      MuiPopover: {
        styleOverrides: {
          paper: overlayStyles,
        },
      },
    },
  });

  if (muiThemeCache.size >= MAX_CACHED_THEMES) {
    const oldestKey = muiThemeCache.keys().next().value;
    if (oldestKey !== undefined) {
      muiThemeCache.delete(oldestKey);
    }
  }
  muiThemeCache.set(cacheKey, built);
  return built;
}

export function MaterialYouProvider({
  initialPrefs,
  initialPlatformSurface,
  children,
}: {
  initialPrefs: ThemePrefs;
  initialPlatformSurface: ResolvedThemeSurface;
  children: React.ReactNode;
}) {
  const [prefs, setPrefs] = useState<ThemePrefs>(initialPrefs);
  const [systemPrefersLight, setSystemPrefersLight] = useState(false);
  const [platformSurface, setPlatformSurface] =
    useState<ResolvedThemeSurface>(initialPlatformSurface);
  const [systemAccentHex, setSystemAccentHex] = useState<string | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: light)");
    const syncColorScheme = () => setSystemPrefersLight(mq.matches);
    const syncAccent = () => setSystemAccentHex(detectBrowserAccentHex());

    syncColorScheme();
    syncAccent();
    setPlatformSurface(detectClientPlatformSurface());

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

  const resolvedSurface: ResolvedThemeSurface =
    prefs.surface === "auto" ? platformSurface : prefs.surface;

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
    root.dataset.surface = resolvedSurface;
    const vars = tokensToCssVars(tokens);
    for (const [key, val] of Object.entries(vars)) {
      root.style.setProperty(key, val);
    }

    const metas = document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]');
    if (metas.length === 0) {
      const meta = document.createElement("meta");
      meta.name = "theme-color";
      meta.content = tokens.canvas;
      document.head.appendChild(meta);
    } else {
      metas.forEach((meta) => {
        meta.content = tokens.canvas;
      });
    }
  }, [tokens, resolvedMode, resolvedSurface]);

  const muiTheme = useMemo(
    () => getOrCreateMuiTheme(tokens, resolvedSurface),
    [tokens, resolvedSurface],
  );

  const setMode = useCallback((mode: ThemeModePref) => {
    setPrefs((prev) => ({ ...prev, mode }));
    writeClientCookie("pp-theme-mode", mode);
  }, []);

  const setSurface = useCallback((surface: ThemeSurfacePref) => {
    setPrefs((prev) => ({ ...prev, surface }));
    writeClientCookie("pp-theme-surface", surface);
  }, []);

  const setSeedId = useCallback((seedId: ThemeSeedId) => {
    setPrefs((prev) => ({ ...prev, seedId }));
    writeClientCookie("pp-theme-seed", seedId);
  }, []);

  const setCustomHex = useCallback((hex: string) => {
    if (!isValidHexColor(hex)) return;
    setPrefs((prev) => ({ ...prev, seedId: "custom", customHex: hex }));
    writeClientCookie("pp-theme-seed", "custom");
    writeClientCookie("pp-theme-hex", hex);
  }, []);

  const value = useMemo<ThemeSettingsContextValue>(
    () => ({
      prefs,
      resolvedMode,
      resolvedSurface,
      platformSurface,
      systemAccentHex,
      activeSeedHex,
      tokens,
      setMode,
      setSurface,
      setSeedId,
      setCustomHex,
    }),
    [
      prefs,
      resolvedMode,
      resolvedSurface,
      platformSurface,
      systemAccentHex,
      activeSeedHex,
      tokens,
      setMode,
      setSurface,
      setSeedId,
      setCustomHex,
    ],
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
