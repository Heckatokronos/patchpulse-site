import "server-only";
import { cookies } from "next/headers";
import {
  DEFAULT_THEME_PREFS,
  isValidHexColor,
  type ThemeModePref,
  type ThemePrefs,
  type ThemeSeedId,
} from "./material-you";

const VALID_MODES = new Set<ThemeModePref>(["system", "dark", "light"]);
const VALID_SEEDS = new Set<ThemeSeedId>([
  "system",
  "patchpulse",
  "sage",
  "ocean",
  "violet",
  "amber",
  "rose",
  "custom",
]);

export async function readServerThemePrefs(): Promise<ThemePrefs> {
  try {
    const store = await cookies();
    const rawMode = store.get("pp-theme-mode")?.value as ThemeModePref | undefined;
    const rawSeed = store.get("pp-theme-seed")?.value as ThemeSeedId | undefined;
    const rawHex = store.get("pp-theme-hex")?.value ?? "";

    return {
      mode: rawMode && VALID_MODES.has(rawMode) ? rawMode : DEFAULT_THEME_PREFS.mode,
      seedId: rawSeed && VALID_SEEDS.has(rawSeed) ? rawSeed : DEFAULT_THEME_PREFS.seedId,
      customHex: isValidHexColor(rawHex) ? rawHex : DEFAULT_THEME_PREFS.customHex,
    };
  } catch {
    return DEFAULT_THEME_PREFS;
  }
}
