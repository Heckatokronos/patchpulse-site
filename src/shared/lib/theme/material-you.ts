export type ThemeModePref = "system" | "dark" | "light";
export type ResolvedThemeMode = "dark" | "light";
export type ThemeSurfacePref = "auto" | "material" | "liquid";
export type ResolvedThemeSurface = "material" | "liquid";
export type ThemeSeedId =
  | "system"
  | "patchpulse"
  | "sage"
  | "ocean"
  | "violet"
  | "amber"
  | "rose"
  | "custom";

export interface ThemePrefs {
  mode: ThemeModePref;
  surface: ThemeSurfacePref;
  seedId: ThemeSeedId;
  customHex: string;
}

export interface ThemePreset {
  id: Exclude<ThemeSeedId, "system" | "custom">;
  hex: string;
  labelRu: string;
  labelEn: string;
}

export const THEME_PRESETS: readonly ThemePreset[] = [
  { id: "patchpulse", hex: "#18c2b4", labelRu: "PatchPulse", labelEn: "PatchPulse" },
  { id: "sage", hex: "#5ca077", labelRu: "Шалфей", labelEn: "Sage" },
  { id: "ocean", hex: "#4d8ef7", labelRu: "Океан", labelEn: "Ocean" },
  { id: "violet", hex: "#9b7bf2", labelRu: "Лаванда", labelEn: "Violet" },
  { id: "amber", hex: "#df9f3d", labelRu: "Янтарь", labelEn: "Amber" },
  { id: "rose", hex: "#df6a87", labelRu: "Роза", labelEn: "Rose" },
];

export const DEFAULT_THEME_PREFS: ThemePrefs = {
  mode: "system",
  surface: "auto",
  seedId: "system",
  customHex: "#18c2b4",
};

export interface MaterialYouTokens {
  mode: ResolvedThemeMode;
  canvas: string;
  panel: string;
  panelHi: string;
  line: string;
  lineHi: string;
  ink: string;
  inkSoft: string;
  inkFaint: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  secondary: string;
  onSecondary: string;
  headerBg: string;
  ctaBg: string;
  ctaFg: string;
  ctaHover: string;
  ok: string;
  err: string;
  glassHeader: string;
  glassPanel: string;
  glassPanelHi: string;
  glassBorder: string;
  glassHighlight: string;
  glassShadow: string;
  ambientOne: string;
  ambientTwo: string;
}

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

export function detectAppleFromUserAgent(ua: string | null | undefined): boolean {
  if (!ua) return false;
  return /iPhone|iPad|iPod|Macintosh/i.test(ua);
}

export function detectClientPlatformSurface(): ResolvedThemeSurface {
  if (typeof navigator === "undefined") return "material";
  const ua = navigator.userAgent ?? "";
  if (/iPhone|iPad|iPod/i.test(ua)) return "liquid";
  // iPadOS in Desktop mode reports Macintosh + touch points
  if (/Macintosh/i.test(ua)) {
    const isIpadTouch = navigator.maxTouchPoints > 1;
    const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/i.test(ua);
    if (isIpadTouch || isSafari) return "liquid";
  }
  return "material";
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  const num = Number.parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [(h * 60) % 360, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hn = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = l - c / 2;
  let r = 0;
  let g = 0;
  let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

function hslToHex(h: number, s: number, l: number): string {
  const [r, g, b] = hslToRgb(h, s, l);
  return rgbToHex(r, g, b);
}

function hexToRgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function resolveSeedHex(prefs: ThemePrefs, systemAccentHex: string | null): {
  hex: string;
  isDefaultPatchPulse: boolean;
} {
  if (prefs.seedId === "system") {
    if (systemAccentHex && isValidHexColor(systemAccentHex)) {
      return { hex: systemAccentHex, isDefaultPatchPulse: false };
    }
    return { hex: "#18c2b4", isDefaultPatchPulse: true };
  }
  if (prefs.seedId === "custom" && isValidHexColor(prefs.customHex)) {
    return { hex: prefs.customHex, isDefaultPatchPulse: false };
  }
  const preset = THEME_PRESETS.find((p) => p.id === prefs.seedId);
  if (preset) {
    return { hex: preset.hex, isDefaultPatchPulse: preset.id === "patchpulse" };
  }
  return { hex: "#18c2b4", isDefaultPatchPulse: true };
}

export function buildMaterialYouTokens(
  seedHex: string,
  mode: ResolvedThemeMode,
  isDefaultPatchPulse: boolean,
): MaterialYouTokens {
  if (mode === "dark" && isDefaultPatchPulse) {
    return {
      mode: "dark",
      canvas: "#0d1016",
      panel: "#131720",
      panelHi: "#181d29",
      line: "#1f2533",
      lineHi: "#2d3548",
      ink: "#edf0f5",
      inkSoft: "#96a0b3",
      inkFaint: "#6c768b",
      primary: "#18c2b4",
      onPrimary: "#0d1016",
      primarySoft: "rgba(24, 194, 180, 0.12)",
      secondary: "#e7ad44",
      onSecondary: "#0d1016",
      headerBg: "rgba(13, 16, 22, 0.88)",
      ctaBg: "#eef1f6",
      ctaFg: "#0d1016",
      ctaHover: "#ffffff",
      ok: "#4ade80",
      err: "#f05252",
      glassHeader: "rgba(15, 20, 30, 0.62)",
      glassPanel: "rgba(22, 28, 41, 0.56)",
      glassPanelHi: "rgba(27, 34, 50, 0.72)",
      glassBorder: "rgba(255, 255, 255, 0.14)",
      glassHighlight: "rgba(255, 255, 255, 0.18)",
      glassShadow: "0 14px 36px rgba(0, 0, 0, 0.36)",
      ambientOne: "rgba(24, 194, 180, 0.18)",
      ambientTwo: "rgba(88, 101, 242, 0.15)",
    };
  }

  const safeHex = isValidHexColor(seedHex) ? seedHex : "#18c2b4";
  const [r, g, b] = hexToRgb(safeHex);
  const [hue, sat] = rgbToHsl(r, g, b);
  const chroma = clamp(sat, 0.42, 0.82);

  if (mode === "dark") {
    const primary = hslToHex(hue, clamp(chroma, 0.52, 0.78), 0.72);
    const onPrimary = hslToHex(hue, clamp(chroma, 0.48, 0.76), 0.13);
    const secondary = hslToHex((hue + 38) % 360, clamp(chroma * 0.72, 0.36, 0.64), 0.75);
    const onSecondary = hslToHex((hue + 38) % 360, clamp(chroma * 0.72, 0.36, 0.64), 0.14);
    const canvas = hslToHex(hue, 0.16, 0.068);
    const panel = hslToHex(hue, 0.17, 0.102);
    const panelHi = hslToHex(hue, 0.18, 0.14);
    const line = hslToHex(hue, 0.16, 0.175);
    const lineHi = hslToHex(hue, 0.17, 0.245);
    const ink = hslToHex(hue, 0.14, 0.94);
    const inkSoft = hslToHex(hue, 0.12, 0.67);
    const inkFaint = hslToHex(hue, 0.1, 0.5);
    const ctaHover = hslToHex(hue, clamp(chroma, 0.52, 0.78), 0.8);

    return {
      mode: "dark",
      canvas,
      panel,
      panelHi,
      line,
      lineHi,
      ink,
      inkSoft,
      inkFaint,
      primary,
      onPrimary,
      primarySoft: hexToRgba(primary, 0.14),
      secondary,
      onSecondary,
      headerBg: hexToRgba(canvas, 0.88),
      ctaBg: primary,
      ctaFg: onPrimary,
      ctaHover,
      ok: "#4ade80",
      err: "#f05252",
      glassHeader: hexToRgba(canvas, 0.62),
      glassPanel: hexToRgba(panelHi, 0.54),
      glassPanelHi: hexToRgba(panelHi, 0.72),
      glassBorder: "rgba(255, 255, 255, 0.14)",
      glassHighlight: "rgba(255, 255, 255, 0.18)",
      glassShadow: "0 14px 36px rgba(0, 0, 0, 0.36)",
      ambientOne: hexToRgba(primary, 0.19),
      ambientTwo: hexToRgba(secondary, 0.14),
    };
  }

  // Material Design 3 Light Dynamic Tonal Palette
  const primary = hslToHex(hue, clamp(chroma, 0.48, 0.78), 0.37);
  const onPrimary = "#ffffff";
  const secondary = hslToHex((hue + 38) % 360, clamp(chroma * 0.68, 0.34, 0.6), 0.41);
  const onSecondary = "#ffffff";
  const canvas = hslToHex(hue, 0.22, 0.975);
  const panel = hslToHex(hue, 0.2, 0.94);
  const panelHi = hslToHex(hue, 0.2, 0.895);
  const line = hslToHex(hue, 0.17, 0.85);
  const lineHi = hslToHex(hue, 0.17, 0.75);
  const ink = hslToHex(hue, 0.2, 0.12);
  const inkSoft = hslToHex(hue, 0.13, 0.34);
  const inkFaint = hslToHex(hue, 0.11, 0.47);
  const ctaHover = hslToHex(hue, clamp(chroma, 0.48, 0.78), 0.31);

  return {
    mode: "light",
    canvas,
    panel,
    panelHi,
    line,
    lineHi,
    ink,
    inkSoft,
    inkFaint,
    primary,
    onPrimary,
    primarySoft: hexToRgba(primary, 0.12),
    secondary,
    onSecondary,
    headerBg: hexToRgba(canvas, 0.88),
    ctaBg: primary,
    ctaFg: onPrimary,
    ctaHover,
    ok: "#16803d",
    err: "#dc2626",
    glassHeader: "rgba(255, 255, 255, 0.66)",
    glassPanel: "rgba(255, 255, 255, 0.62)",
    glassPanelHi: "rgba(255, 255, 255, 0.78)",
    glassBorder: "rgba(255, 255, 255, 0.76)",
    glassHighlight: "rgba(255, 255, 255, 0.94)",
    glassShadow: "0 12px 32px rgba(15, 23, 42, 0.08)",
    ambientOne: hexToRgba(primary, 0.15),
    ambientTwo: hexToRgba(secondary, 0.12),
  };
}

/**
 * Reads the browser/OS CSS System Color `AccentColor`.
 * On Android 12+ Chrome, `AccentColor` exposes the user's Material You dynamic wallpaper color.
 * On Windows/macOS/Linux, it reflects the OS accent color when supported.
 */
export function detectBrowserAccentHex(): string | null {
  if (typeof window === "undefined" || typeof document === "undefined") return null;
  try {
    const probe = document.createElement("span");
    probe.style.position = "fixed";
    probe.style.visibility = "hidden";
    probe.style.pointerEvents = "none";
    probe.style.backgroundColor = "AccentColor";
    document.body.appendChild(probe);
    const computed = window.getComputedStyle(probe).backgroundColor;
    probe.remove();

    const match = computed.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!match) return null;
    const r = Number(match[1]);
    const g = Number(match[2]);
    const b = Number(match[3]);
    const alpha = match[4] !== undefined ? Number(match[4]) : 1;
    if (alpha < 0.5) return null;

    // Ignore neutral gray/black/white fallbacks when the OS has no chromatic accent
    const [, sat, lum] = rgbToHsl(r, g, b);
    if (sat < 0.08 || lum < 0.06 || lum > 0.94) return null;

    return rgbToHex(r, g, b);
  } catch {
    return null;
  }
}

export function tokensToCssVars(tokens: MaterialYouTokens): Record<string, string> {
  return {
    "--pp-canvas": tokens.canvas,
    "--pp-panel": tokens.panel,
    "--pp-panel-hi": tokens.panelHi,
    "--pp-line": tokens.line,
    "--pp-line-hi": tokens.lineHi,
    "--pp-ink": tokens.ink,
    "--pp-ink-soft": tokens.inkSoft,
    "--pp-ink-faint": tokens.inkFaint,
    "--pp-teal": tokens.primary,
    "--pp-teal-soft": tokens.primarySoft,
    "--pp-gold": tokens.secondary,
    "--pp-header-bg": tokens.headerBg,
    "--pp-cta-bg": tokens.ctaBg,
    "--pp-cta-fg": tokens.ctaFg,
    "--pp-cta-hover": tokens.ctaHover,
    "--pp-ok": tokens.ok,
    "--pp-err": tokens.err,
    "--pp-glass-header": tokens.glassHeader,
    "--pp-glass-panel": tokens.glassPanel,
    "--pp-glass-panel-hi": tokens.glassPanelHi,
    "--pp-glass-border": tokens.glassBorder,
    "--pp-glass-highlight": tokens.glassHighlight,
    "--pp-glass-shadow": tokens.glassShadow,
    "--pp-ambient-1": tokens.ambientOne,
    "--pp-ambient-2": tokens.ambientTwo,
  };
}
