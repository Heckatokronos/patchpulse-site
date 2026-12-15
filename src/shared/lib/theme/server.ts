import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import {
  DEFAULT_THEME_PREFS,
  detectPlatformSurfaceFromUA,
  isValidHexColor,
  THEME_PRESETS,
  type ResolvedThemeSurface,
  type ThemeModePref,
  type ThemePrefs,
  type ThemeSeedId,
  type ThemeSurfacePref,
} from "./material-you";

const VALID_MODES = new Set<ThemeModePref>(["system", "dark", "light"]);
const VALID_SURFACES = new Set<ThemeSurfacePref>(["auto", "material", "liquid"]);
const VALID_SEEDS = new Set<ThemeSeedId>([
  "system",
  "custom",
  ...THEME_PRESETS.map((preset) => preset.id),
]);

export interface ServerThemeContext {
  prefs: ThemePrefs;
  platformSurface: ResolvedThemeSurface;
}

export const readServerThemePrefs = cache(async (): Promise<ServerThemeContext> => {
  try {
    const [store, hdrs] = await Promise.all([cookies(), headers()]);
    const rawMode = store.get("pp-theme-mode")?.value as ThemeModePref | undefined;
    const rawSurface = store.get("pp-theme-surface")?.value as ThemeSurfacePref | undefined;
    const rawSeed = store.get("pp-theme-seed")?.value as ThemeSeedId | undefined;
    const rawHex = store.get("pp-theme-hex")?.value ?? "";

    const platformSurface = detectPlatformSurfaceFromUA(hdrs.get("user-agent"));

    return {
      prefs: {
        mode: rawMode && VALID_MODES.has(rawMode) ? rawMode : DEFAULT_THEME_PREFS.mode,
        surface:
          rawSurface && VALID_SURFACES.has(rawSurface) ? rawSurface : DEFAULT_THEME_PREFS.surface,
        seedId: rawSeed && VALID_SEEDS.has(rawSeed) ? rawSeed : DEFAULT_THEME_PREFS.seedId,
        customHex: isValidHexColor(rawHex) ? rawHex : DEFAULT_THEME_PREFS.customHex,
      },
      platformSurface,
    };
  } catch {
    return {
      prefs: DEFAULT_THEME_PREFS,
      platformSurface: "material",
    };
  }
});
