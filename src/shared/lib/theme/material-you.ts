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
  surfaceLow: string;
  panel: string;
  panelHi: string;
  surfaceHighest: string;
  line: string;
  lineHi: string;
  ink: string;
  inkSoft: string;
  inkFaint: string;
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  primarySoft: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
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

export function detectPlatformSurfaceFromUA(
  ua: string | null | undefined,
  maxTouchPoints = 0,
): ResolvedThemeSurface {
  if (!ua) return "material";
  if (/iPhone|iPad|iPod/i.test(ua)) return "liquid";
  if (/Macintosh/i.test(ua)) {
    const isIpadTouch = maxTouchPoints > 1;
    const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR|Firefox/i.test(ua);
    if (isIpadTouch || isSafari) return "liquid";
  }
  return "material";
}

export function detectClientPlatformSurface(): ResolvedThemeSurface {
  if (typeof navigator === "undefined") return "material";
  return detectPlatformSurfaceFromUA(navigator.userAgent, navigator.maxTouchPoints ?? 0);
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

function srgbChannelToLinear(c: number): number {
  const n = c / 255;
  return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return (
    0.2126 * srgbChannelToLinear(r) +
    0.7152 * srgbChannelToLinear(g) +
    0.0722 * srgbChannelToLinear(b)
  );
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Подбирает светлоту цвета, чтобы контраст к targetHex соответствовал minRatio (WCAG AA >= 4.5). */
function ensureContrastHsl(
  h: number,
  s: number,
  startL: number,
  targetHex: string,
  minRatio: number,
  direction: "darker" | "lighter",
): string {
  let l = clamp(startL, 0.04, 0.96);
  for (let step = 0; step < 30; step++) {
    const candidate = hslToHex(h, s, l);
    if (contrastRatio(candidate, targetHex) >= minRatio) {
      return candidate;
    }
    l = clamp(direction === "darker" ? l - 0.02 : l + 0.02, 0.04, 0.96);
  }
  return hslToHex(h, s, l);
}

/**
 * Generates a full Material Design 3 tonal palette (Surface Container hierarchy,
 * Primary / PrimaryContainer / SecondaryContainer, OutlineVariant) from any seed hex.
 */
export function buildMaterialYouTokens(
  seedHex: string,
  mode: ResolvedThemeMode,
  isDefaultPatchPulse: boolean,
): MaterialYouTokens {
  if (mode === "dark" && isDefaultPatchPulse) {
    return {
      mode: "dark",
      canvas: "#0e1416",
      surfaceLow: "#141b1e",
      panel: "#192226",
      panelHi: "#212c31",
      surfaceHighest: "#2b383e",
      line: "rgba(182, 206, 212, 0.12)",
      lineHi: "rgba(182, 206, 212, 0.24)",
      ink: "#e4edef",
      inkSoft: "#b0c2c7",
      inkFaint: "#94a9b0",
      primary: "#6ee0d4",
      onPrimary: "#003733",
      primaryContainer: "#0c4f49",
      onPrimaryContainer: "#a7f6ed",
      primarySoft: "rgba(110, 224, 212, 0.14)",
      secondary: "#efc06e",
      onSecondary: "#3d2900",
      secondaryContainer: "#4a3818",
      onSecondaryContainer: "#ffdfa8",
      headerBg: "rgba(14, 20, 22, 0.84)",
      ctaBg: "#6ee0d4",
      ctaFg: "#003733",
      ctaHover: "#8cebe1",
      ok: "#5ee18a",
      err: "#ff7b7b",
      glassHeader: "rgba(16, 23, 27, 0.62)",
      glassPanel: "rgba(25, 34, 38, 0.56)",
      glassPanelHi: "rgba(33, 44, 49, 0.74)",
      glassBorder: "rgba(255, 255, 255, 0.14)",
      glassHighlight: "rgba(255, 255, 255, 0.18)",
      glassShadow: "0 16px 40px rgba(0, 0, 0, 0.36)",
      ambientOne: "rgba(110, 224, 212, 0.18)",
      ambientTwo: "rgba(88, 101, 242, 0.15)",
    };
  }

  const safeHex = isValidHexColor(seedHex) ? seedHex : "#18c2b4";
  const [r, g, b] = hexToRgb(safeHex);
  const [hue, sat] = rgbToHsl(r, g, b);
  const chroma = clamp(sat, 0.44, 0.82);
  const secHue = (hue + 38) % 360;

  if (mode === "dark") {
    const primary = hslToHex(hue, clamp(chroma, 0.52, 0.78), 0.75);
    const onPrimary = hslToHex(hue, clamp(chroma, 0.5, 0.78), 0.13);
    const primaryContainer = hslToHex(hue, clamp(chroma * 0.78, 0.38, 0.66), 0.22);
    const onPrimaryContainer = hslToHex(hue, clamp(chroma, 0.55, 0.85), 0.88);
    const secondary = hslToHex(secHue, clamp(chroma * 0.7, 0.36, 0.62), 0.76);
    const onSecondary = hslToHex(secHue, clamp(chroma * 0.7, 0.36, 0.62), 0.14);
    const secondaryContainer = hslToHex(secHue, clamp(chroma * 0.52, 0.26, 0.48), 0.22);
    const onSecondaryContainer = hslToHex(secHue, clamp(chroma * 0.72, 0.4, 0.68), 0.88);

    const canvas = hslToHex(hue, 0.18, 0.068);
    const surfaceLow = hslToHex(hue, 0.18, 0.095);
    const panel = hslToHex(hue, 0.19, 0.122);
    const panelHi = hslToHex(hue, 0.19, 0.158);
    const surfaceHighest = hslToHex(hue, 0.2, 0.2);

    const ink = hslToHex(hue, 0.15, 0.93);
    const inkSoft = hslToHex(hue, 0.13, 0.74);
    const inkFaint = ensureContrastHsl(hue, 0.11, 0.62, panelHi, 4.7, "lighter");
    const ctaHover = hslToHex(hue, clamp(chroma, 0.52, 0.78), 0.82);

    return {
      mode: "dark",
      canvas,
      surfaceLow,
      panel,
      panelHi,
      surfaceHighest,
      line: hexToRgba(inkSoft, 0.16),
      lineHi: hexToRgba(inkSoft, 0.3),
      ink,
      inkSoft,
      inkFaint,
      primary,
      onPrimary,
      primaryContainer,
      onPrimaryContainer,
      primarySoft: hexToRgba(primary, 0.14),
      secondary,
      onSecondary,
      secondaryContainer,
      onSecondaryContainer,
      headerBg: hexToRgba(canvas, 0.84),
      ctaBg: primary,
      ctaFg: onPrimary,
      ctaHover,
      ok: "#5ee18a",
      err: "#ff7b7b",
      glassHeader: hexToRgba(canvas, 0.62),
      glassPanel: hexToRgba(panelHi, 0.54),
      glassPanelHi: hexToRgba(panelHi, 0.74),
      glassBorder: "rgba(255, 255, 255, 0.14)",
      glassHighlight: "rgba(255, 255, 255, 0.18)",
      glassShadow: "0 16px 40px rgba(0, 0, 0, 0.36)",
      ambientOne: hexToRgba(primary, 0.19),
      ambientTwo: hexToRgba(secondary, 0.14),
    };
  }

  // Material Design 3 Light Dynamic Tonal Palette (WCAG AA >= 4.5:1)
  const canvas = hslToHex(hue, 0.22, 0.978);
  const surfaceLow = hslToHex(hue, 0.24, 0.952);
  const panel = hslToHex(hue, 0.25, 0.928);
  const panelHi = hslToHex(hue, 0.24, 0.892);
  const surfaceHighest = hslToHex(hue, 0.23, 0.855);

  const onPrimary = "#ffffff";
  const primarySat = clamp(chroma, 0.48, 0.78);
  const primary = ensureContrastHsl(hue, primarySat, 0.3, onPrimary, 4.8, "darker");
  const ctaHover = ensureContrastHsl(hue, primarySat, 0.24, onPrimary, 6.0, "darker");
  const primaryContainer = hslToHex(hue, clamp(chroma * 0.76, 0.38, 0.68), 0.86);
  const onPrimaryContainer = ensureContrastHsl(
    hue,
    clamp(chroma, 0.5, 0.78),
    0.16,
    primaryContainer,
    7.0,
    "darker",
  );
  const onSecondary = "#ffffff";
  const secondary = ensureContrastHsl(
    secHue,
    clamp(chroma * 0.64, 0.34, 0.58),
    0.32,
    onSecondary,
    4.8,
    "darker",
  );
  const secondaryContainer = hslToHex(secHue, clamp(chroma * 0.6, 0.3, 0.54), 0.87);
  const onSecondaryContainer = ensureContrastHsl(
    secHue,
    clamp(chroma * 0.65, 0.34, 0.58),
    0.18,
    secondaryContainer,
    7.0,
    "darker",
  );

  const ink = hslToHex(hue, 0.22, 0.12);
  const inkSoft = ensureContrastHsl(hue, 0.14, 0.32, panel, 5.5, "darker");
  const inkFaint = ensureContrastHsl(hue, 0.11, 0.38, panel, 4.7, "darker");

  return {
    mode: "light",
    canvas,
    surfaceLow,
    panel,
    panelHi,
    surfaceHighest,
    line: hexToRgba(inkSoft, 0.16),
    lineHi: hexToRgba(inkSoft, 0.3),
    ink,
    inkSoft,
    inkFaint,
    primary,
    onPrimary,
    primaryContainer,
    onPrimaryContainer,
    primarySoft: hexToRgba(primary, 0.12),
    secondary,
    onSecondary,
    secondaryContainer,
    onSecondaryContainer,
    headerBg: hexToRgba(canvas, 0.86),
    ctaBg: primary,
    ctaFg: onPrimary,
    ctaHover,
    ok: "#16803d",
    err: "#dc2626",
    glassHeader: "rgba(255, 255, 255, 0.66)",
    glassPanel: "rgba(255, 255, 255, 0.62)",
    glassPanelHi: "rgba(255, 255, 255, 0.78)",
    glassBorder: "rgba(255, 255, 255, 0.78)",
    glassHighlight: "rgba(255, 255, 255, 0.94)",
    glassShadow: "0 14px 36px rgba(15, 23, 42, 0.08)",
    ambientOne: hexToRgba(primary, 0.15),
    ambientTwo: hexToRgba(secondary, 0.12),
  };
}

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
    "--pp-surface-low": tokens.surfaceLow,
    "--pp-panel": tokens.panel,
    "--pp-panel-hi": tokens.panelHi,
    "--pp-surface-highest": tokens.surfaceHighest,
    "--pp-line": tokens.line,
    "--pp-line-hi": tokens.lineHi,
    "--pp-ink": tokens.ink,
    "--pp-ink-soft": tokens.inkSoft,
    "--pp-ink-faint": tokens.inkFaint,
    "--pp-teal": tokens.primary,
    "--pp-on-teal": tokens.onPrimary,
    "--pp-primary-container": tokens.primaryContainer,
    "--pp-on-primary-container": tokens.onPrimaryContainer,
    "--pp-teal-soft": tokens.primarySoft,
    "--pp-gold": tokens.secondary,
    "--pp-secondary-container": tokens.secondaryContainer,
    "--pp-on-secondary-container": tokens.onSecondaryContainer,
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
