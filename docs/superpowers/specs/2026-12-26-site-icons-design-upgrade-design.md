# PatchPulse Site & Bot Icons Design Upgrade (Approach 1)

**Date:** 2026-12-26  
**Repository:** `patchpulse-web` (`slatejournal.xyz`, Next.js 16.5.2, React 19.3.1, MUI v9.6.0, FSD architecture)  
**Companion assets:** Discord bot avatar / banner exports (`public/assets/logo.svg`, `public/assets/logo-transparent.svg`, `public/assets/logo-discord.png`, `public/assets/banner.svg`, `public/assets/patch-cover.svg`, `public/assets/og-preview.png`)  
**Status:** Approved by user — moving to implementation plan

---

## 1. Intent & Why

PatchPulse already has a strong functional base (live bot snapshot API, Material You dynamic palettes, iOS Liquid Glass mode, real TTS audio playback, strict nonce CSP, and automated regression tests). However, visual and UX comparison against real developer/utility marketing sites and brand marks in Screenrove (`checkly-marketing-home` captured 2026-10-22, `linear-marketing-home` captured 2026-09-20, `framer-marketing-home` captured 2026-09-27, `supabase-marketing-home` captured 2026-09-27, `search_logos`, `suggest_polish`, and `get_motion_guidelines`) exposed four concrete gaps:

1. **Brand icon legibility & consistency:** `logo.svg` nests a `284×284` bordered tile inside a `512×512` dark square (only 55% canvas fill, pulse line 37% wide) with an amber dot at `(372, 140)` near the Discord circular avatar mask edge, while `og-preview.png` renders a different teal-stroke mark.
2. **Hero clutter & nested switchers:** Bot status is split across three locations (uptime pill above `h1`, `.opening-note` under CTAs, and `LIVE` badge + timestamp inside `.chat-window`), while `.chat-window` stacks 6 command tabs above 6 game chips inside `.dc-card`.
3. **Static dark-only graphics & mixed icon styles:** `patch-cover.svg` and `banner.svg` hardcode dark navy fills (`#121826`, `#191620`), clashing with Light mode and custom Material You seeds; `TtsVoiceLab` waveform never reacts to playback; site controls mix `1.5px` custom SVGs with raw OS emoji (`▶`, `⏹`, `🔊`, `✓`, `✕`).
4. **Uneven heading scale & static interactions:** Section `h2` headings use three inconsistent scales across sections, and interactive tabs, copy buttons, and CTA/LFG buttons snap abruptly without tactile feedback.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Ship a unified, unmistakable PatchPulse brand mark that reads cleanly at `16px` favicon, `28px` header, `32px` circular Discord avatar (safe from circular crop & bottom-right online presence dot), and `1200×630` OG social preview.
- Keep the proven two-column Hero split while simplifying its visual hierarchy: un-nest the 6-game switcher into a clean strip above the Discord preview, consolidate status signals, and add a one-click copyable `/setup` command chip under the Hero CTAs.
- Make in-page graphics (`FeaturesShowcase` Spotlight visual and `TtsVoiceLab` waveform header) natively adapt to Dark/Light mode, all Material You palettes, and iOS Liquid Glass, with live playback feedback in `TtsVoiceLab`.
- Standardize section `h2` typography, vertical band rhythm, and site UI control iconography (`1.5px` stroke SVGs).
- Add restrained, GPU-composited (`transform`/`opacity`) micro-interactions for tabs, copy actions, and button presses with full `prefers-reduced-motion` support.

### Non-Goals
- Rebuilding the Hero into a full-width stacked showcase (Approach 2).
- Redesigning the live Discord embed inner anatomy (`.dc-card` stays faithful to real Discord Components v2 output, including Discord emoji inside simulated bot message text).
- Adding new npm packages, animation libraries (Framer Motion, etc.), external icon packs, or web fonts.
- Changing backend API endpoints (`/api/live`, `/api/health`, `/api/tts-sample`), Rust bot logic, or authentication/CSP security posture.

### Anti-Goals (Failure Conditions)
- Breaking `tests/review.test.cjs` — specifically `<p class="opening-note">...</p>` SSR contract and strict per-request nonce CSP without `'unsafe-inline'` in `script-src`.
- Introducing FOUC in Light/System SSR mode or breaking WCAG AA (`>= 4.5:1`) contrast across any Material You seed in `tests/unit.test.mjs`.
- Adding decorative clutter, artificial "Trusted by" logo bars, em-dash-heavy AI marketing fluff, or layout-shifting animations (`width`/`height`/`margin` transitions).
- Triggering horizontal overflow or scroll-trapping on mobile (`<= 600px`, `<= 420px`, `<= 390px`).

---

## 3. Hard Technical Constraints

1. **Zero new dependencies:** Implement everything with existing React 19, MUI v9.6, CSS custom properties, and inline/static SVG.
2. **Strict FSD layering (`patchpulse-web`):**
   - `shared`: reusable SVG icons (`src/shared/ui/Icons.tsx`), brand logo/graphic primitives if pure UI, copy button helpers, i18n keys.
   - `entities`: `GAME_META`, bot overview context/formatters.
   - `features`: `TtsVoiceLab`, `CommandsDirectory`, `CopyInviteButton`, `MiniClashPreview`.
   - `widgets`: `SiteHeader`, `OpeningSection`, `DiscordPreview`, `FeaturesShowcase`, `TtsSection`, `InstallSection`.
   - `views`: `HomeInteractive` coordinates cross-widget state (e.g., `previewTab` + `selectedGame` between Hero/Preview and Features).
3. **Contract tests:**
   - `tests/review.test.cjs`: `<p class="opening-note">...</p>` MUST remain a `<p>` element with exact class `opening-note` rendering `liveSummary` (never containing `Riot & Steam: OK` before first poll).
   - `tests/unit.test.mjs`: all existing tests must continue passing; add unit tests for any new pure helper introduced (if any).
   - `CopySelectionGuard` in `ThemeRegistry.tsx`: any new copyable chip (such as `/setup`) MUST have `data-allow-copy="true"` and use `navigator.clipboard.writeText` cleanly.
4. **Local toolchain constraint:** `node`/`npm` are not installed on this Windows host; TypeScript typechecking, `next build`, and `node --test` run in GitHub Actions CI after push (and static SVG/PNG rendering + Python verification run locally). Every TypeScript type, MUI v9 prop (e.g., `slotProps`), and CSS selector must be checked with extreme care before committing.
5. **Bilingual parity:** Every new or updated label/aria-label must be typed in `src/shared/lib/i18n/types.ts` and populated in both `ru.ts` and `en.ts`.
6. **Surface modes:** Every updated surface must look crisp in **Material Dark**, **Material Light**, **custom Material You seeds**, **iOS Liquid Glass Dark**, **iOS Liquid Glass Light**, and `@media (prefers-reduced-transparency: reduce)`.

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **1. Refined Split Hero + Unified Icons & Micro-Interactions** | Keep 2-column Hero (informed by `checkly-marketing-home`, 2026-10-22), hoist 6-game rail above Discord preview, add copyable `/setup` chip, redesign bot icons/graphics to be full-bleed & theme-aware, unify `h2` scale, add CSS spring motion (`interior-tabs`, `interior-copy-button`). | Highest visual/UX lift with lowest layout risk on mobile and Liquid Glass; preserves familiar above-the-fold framing. | **Selected by user** |
| **2. Wide Showcase-First Hero + Icon Redesign** | Stacked headline + full-width `1060px` Discord window with left channel sidebar (informed by `framer-marketing-home` 2026-09-27 and `linear-marketing-home` 2026-09-20). | Great horizontal space for `/profile`, but pushes preview lower on `1366×768` laptops and requires heavier mobile rework. | Rejected |
| **3. Icons & Motion Polish Only** | Keep all current layouts untouched; replace only SVG assets, UI emojis, `h2` sizes, and CSS transitions. | Fastest, but leaves nested command+game switchers and fragmented Hero status unresolved. | Rejected |

---

## 5. Detailed Design Specification

### 5.1 Brand Icons & Exportable Bot Assets

Reference findings from Screenrove `search_logos` (Upstash, Modal, GanttPRO, MongoDB Atlas, Netlify, Neon): single solid container fill (no nested bordered box-in-box), 2–3 high-contrast colours max, bold central glyph occupying ~65–72% of canvas width.

1. **`public/assets/logo.svg` (Primary App & Site Mark, `512×512`)**
   - **Geometry:** Full-bleed dark slate-teal backdrop (`#0d1519` to `#142126` subtle vertical linear gradient matching PatchPulse's `#0e1416` canvas, zero nested inner border box).
   - **Silhouette:** Bold rounded pulse waveform centered optically at `y=260`, spanning `x=86..426` (~66.4% of `512px`, stroke width `38px`, `stroke-linecap="round"`, `stroke-linejoin="round"`), rendered in crisp off-white `#eef6f7` with a vibrant teal peak gradient (`#6ee0d4` → `#1fc8b8`) on the rising central spike so it carries brand identity even without an outer frame.
   - **Live Patch Ping Dot:** Positioned cleanly at `(382, 134)` with radius `34px` in warm amber `#f0b34c` and a clean knockout halo (`stroke="#0f191e" stroke-width="16"`). Distance from `(256, 256)` to outer edge of dot = `174.9 + 34 = 208.9px`, comfortably inside the `256px` Discord circle radius (`47px` safe margin) and opposite the bottom-right Discord online status indicator (`+x, +y`).
   - **Small-size legibility:** At `16×16` favicon and `28×28` `.brand-logo` (`border-radius: 7px`), stroke renders at ~2px visual thickness with no competing inner box border.
2. **`public/assets/logo-transparent.svg` (Transparent Mark for Dark/Light Overlays, `512×512`)**
   - Rounded squircle container (`x=32, y=32, width=448, height=448, rx=112`, 87.5% canvas fill) with subtle inner specular edge (`rgba(110, 224, 212, 0.24)` `stroke-width="6"`) carrying the exact same pulse path and amber ping dot.
3. **Discord Avatar PNG & Synchronized OG Preview**
   - Rasterize `public/assets/logo.svg` to a crisp `512×512` PNG (`public/assets/logo-discord.png`, plus copy to scratch/artifacts for direct Discord Developer Portal upload).
   - Regenerate `public/assets/og-preview.png` (`1200×630`) so its logo mark matches the new `logo.svg` 1:1 (eliminating the current brand divergence), keeping clean PatchPulse dark teal surface, typography, and 6-game pills.
4. **Updated Static Fallbacks (`public/assets/patch-cover.svg`, `public/assets/banner.svg`)**
   - Refresh `patch-cover.svg` (`800×320`) to match the teal-slate `#131b20` palette (used only when a live news post lacks an external cover image).
   - Refresh `banner.svg` (`1200×420`) to harmonize with `#0d1519` + `#6ee0d4` + `#f0b34c` (useful as a Discord bot profile banner asset).

### 5.2 Shared Linear SVG UI Icon Set (`src/shared/ui/Icons.tsx`)

Create a lightweight, tree-shakeable set of `1.5px`-stroke vector icons (`aria-hidden="true"`, `currentColor`, `strokeLinecap="round"`, `strokeLinejoin="round"`) exported from `src/shared/index.ts`:
- `PlayIcon`, `StopIcon`, `SpinnerIcon` (used in `TtsVoiceLab` play/stop/loading button, replacing raw `▶` / `⏹`).
- `CopyIcon`, `CheckIcon` (used in `CommandsDirectory`, `CopyInviteButton`, and Hero `/setup` chip — `CheckIcon` uses a normalized `pathLength="1"` path for the `interior-copy-button` stroke-draw animation).
- `DocumentIcon`, `TrophyIcon`, `VolumeIcon`, `ShieldCheckIcon` (consolidates the 4 inline SVGs from `FeaturesShowcase` and replaces raw `🔊` in `MiniClashPreview` chip).
- `MenuIcon`, `CloseIcon`, `ExternalArrowIcon`, `TerminalIcon` (used in `SiteHeader` and Hero `/setup` chip; replaces raw `✕` in `SiteHeader` drawer).

**Explicit Boundary:** Emoji inside simulated Discord message bodies/titles (`DiscordPreview` tabs: `📖`, `🏆`, `📊`, `🔴`, `✅`, `⚔️`, etc.) are **intentionally kept** so the preview stays visually faithful to the real Discord Components v2 messages the bot sends.

### 5.3 Hero & Live Discord Preview (`OpeningSection`, `DiscordPreview`, `NewsPreviewTab`, `HomeInteractive`)

Informed by `checkly-marketing-home` (2026-10-22) and `supabase-marketing-home` (2026-09-27):

1. **Left Column (`OpeningSection.tsx`):**
   - **Live Status Pill:** Retained cleanly above `h1` as the single primary live indicator (`Онлайн · аптайм X` / `Online · uptime X`).
   - **Headline (`h1`):** Keep existing clear RU/EN copy (which already explicitly says "Discord-бот" / "Discord bot"). Keep bold `Onest` `clamp(2.05rem, 3.6vw, 2.95rem)`, `line-height: 1.08`, `letter-spacing: -0.035em`.
   - **Copy (`opening-copy`):** Kept concise and readable (`max-width: 490px`).
   - **Primary & Secondary CTAs:** Keep `Добавить в Discord` (`--pp-cta-bg`) and `Все команды` (`--pp-panel-hi`), adding tactile `:active` press scale (`scale(0.97)`).
   - **Quick-Start `/setup` Copy Chip (New — Checkly pattern):** Directly below the CTA row (above `.opening-note`), add a compact monospace command chip (`data-allow-copy="true"`) displaying `> /setup` (with subtle `t.opening.setupChipHint` e.g. `"Настройка за 1 мин"` / `"1-min setup"` or right-aligned copy icon). Clicking copies `/setup` to clipboard with the `interior-copy-button` icon cross-fade + self-drawing check (`260ms`) and polite `aria-live` status. Styled with `--pp-surface-low` / `1px solid var(--pp-line)` (and Liquid Glass border when `data-surface="liquid"`).
   - **Summary Line (`<p className="opening-note">`):** Preserved verbatim in DOM (`<p className="opening-note">{liveSummary}</p>`) so `tests/review.test.cjs` passes without modification.

2. **Right Column — Un-nested Game Rail + Cleaner Discord Preview (`DiscordPreview.tsx` + `NewsPreviewTab.tsx`):**
   - **Hoisted 6-Game Selector Strip (above `.chat-window`):**
     - Render a compact, labelled row right above `.chat-window`: subtle monospace label (`t.preview.gamesRailLabel`: `"6 игр в ленте"` / `"6 live feeds"`) + 6 interactive game pills (`Deadlock`, `LoL`, `VALORANT`, `OW2`, `CS2`, `Dota 2`), each prefixed by a `6px` coloured status dot using its existing `--pp-<game>` token!
     - Active game pill highlights when `tab === "news"` (using `--pp-panel-hi` / `border-color: var(--pp-line-hi)` and crisp `--pp-ink`); clicking any game pill selects that game AND switches `tab` back to `"news"` if currently viewing `/profile`, `/clash_lfg`, etc.
     - Remove the inner 6-game `<Chip>` row from `NewsPreviewTab.tsx` completely! Now `.dc-card` shows only what Discord actually renders: cover image, game/category sub-line, title, truncated markdown body, and action buttons — eliminating the double-nested switcher stack.
   - **Cleaner `.chat-bar` inside `.chat-window`:**
     - Replace the loud uppercase `LIVE` green chip with a subtle `7px` status dot right next to `# patchpulse` (green for live, amber for stale, grey for demo, with `title`/`aria-label`), keeping the `# patchpulse` channel label calm so the command tabs (`Патчноут`, `/profile`, `/clash_lfg`, `/status`, `/rotation`, `/clash`) have more horizontal breathing room and don't compete with the Hero's status pill.
   - **Flexible Height (`globals.css`):**
     - Replace rigid `height: 632px` on `.chat-window` with `height: 590px` on desktop (`min-height: 560px`) or keep balanced fixed height sized to the sleeker un-nested card so switching tabs never causes jarring page layout jumps (`CLS = 0`) while removing dead bottom whitespace on the News tab. *(Builder may tune exact px within `560px–600px` after checking all 6 tabs so no tab overflows needlessly.)*

### 5.4 Adaptive Theme-Aware Graphics (`FeaturesShowcase` & `TtsVoiceLab`)

1. **Features Spotlight Graphic (`src/widgets/features-showcase/ui/PatchAnatomyGraphic.tsx`):**
   - Replaces `<img src="/assets/patch-cover.svg">` inside `.spotlight-media` in `FeaturesShowcase.tsx`.
   - Pure React + CSS/SVG mini-schematic (localized via `useLocale()`, `aria-hidden` decorative diagram with accessible label on container) displaying how PatchPulse transforms raw patch walls into structured cards:
     - Left accent strip (`var(--pp-teal)` / `var(--pp-lol)`), crisp game & version pill (`LoL · Patch`), 2 grouped hero-change mini-blocks (structured bars using `var(--pp-ink)` / `var(--pp-ink-faint)` opacities), and a miniature tonal `"Подробнее"` / `"Read more"` pill + auto-thread badge.
     - Uses exclusively `--pp-*` CSS variables (`--pp-surface-low`, `--pp-panel-hi`, `--pp-line`, `--pp-teal`, `--pp-primary-container`, `--pp-on-primary-container`, `--pp-ink`), so it automatically looks native in Dark, Light, all 6+ Material You seeds, and Liquid Glass!
   - Also keep `.spotlight-media` rounded (`18px` Material / `14px` Liquid) with clean `1px solid var(--pp-line)`.

2. **Live Adaptive TTS Waveform (`src/features/tts-playground/ui/TtsWaveformGraphic.tsx`):**
   - Replaces `<img src="/assets/banner.svg">` inside `.tts-wave` in `TtsVoiceLab.tsx`.
   - Renders a crisp vector equalizer + center pulse waveform using CSS custom properties (`--pp-surface-low` background, `--pp-teal` primary wave, `--pp-gold` secondary accent peaks, `--pp-line` subtle gridlines) — fully adaptive to Light/Dark and custom Material You seeds!
   - **Audio-driven state:**
     - `idle`: calm low-amplitude waveform with subtle peak dots.
     - `loading`: soft travelling opacity pulse across bars.
     - `playing`: smooth CSS `scaleY` rhythmic bar motion (GPU-composited `transform-origin: center`, staggered delays) + a slim `2px` bottom playback progress track (`transform: scaleX(progress)`) updated from the existing `HTMLAudioElement`'s `timeupdate` event!
     - `prefers-reduced-motion: reduce`: stops bar oscillation completely while keeping the crisp progress fill and state clarity.
   - `TtsVoiceLab` Play/Stop button swaps `▶`/`⏹` emoji for `PlayIcon` / `StopIcon` / `SpinnerIcon` from `src/shared/ui/Icons.tsx`.

### 5.5 Typography & Section Rhythm Normalization (`globals.css`, `CommandsDirectory.tsx`, `InstallSection.tsx`)

1. **Unified `h2` Scale:**
   - Remove the divergent inline `fontSize` overrides on `CommandsDirectory.tsx` (`1.45rem..1.85rem`) and `.install-heading` (`1.35rem..1.7rem` — keep `.install-heading` aligned or clearly scoped as card heading inside the panel while all top-level section `.band-head h2` share `clamp(1.6rem, 2.7vw, 2.15rem)`, `font-weight: 700`, `letter-spacing: -0.03em`, `line-height: 1.15`).
   - Specifically: update `CommandsDirectory.tsx` heading to inherit `.band-head h2` directly (eliminating the visual drop in size compared to Features, TTS, and Changelog).
2. **Band Breathing Room & Separation:**
   - Increase desktop `section.band` vertical padding from `76px 0` to `88px 0` (keeping mobile `44px 0`), and add a subtle hairline top border `border-top: 1px solid var(--pp-line)` on `section.band` (matching Linear/Supabase section pacing without breaking Liquid Glass).
   - Keep `.opening` padding tuned cleanly (`56px 0 48px` on desktop so the hoisted game rail + `.chat-window` sit comfortably above the fold on `1440×900` and `1280×800`).

### 5.6 Screenrove Motion & Micro-Interaction Tokens (`globals.css` + Interactive Components)

Directly grounded in Screenrove `get_motion_guidelines`, `interior-tabs`, and `interior-copy-button`:

1. **Motion CSS Tokens (in `:root`):**
   - `--pp-ease-out: cubic-bezier(0.23, 1, 0.32, 1);`
   - `--pp-ease-spring-snappy: linear(0, 0.1369, 0.3256, 0.4835, 0.6062, 0.7051, 0.7755, 0.829, 0.8698, 0.9009, 0.9245, 0.9425, 0.9562, 0.9667, 0.9746, 0.981, 0.9855, 0.989, 0.9916, 0.9936, 0.9951, 0.9963, 0.9972, 0.9979, 0.9984, 0.9988, 0.9991, 0.9993, 0.9995, 1);` (with clean fallback `cubic-bezier(0.23, 1, 0.32, 1)` for older browsers).
   - `--pp-dur-press: 120ms;`, `--pp-dur-hover: 150ms;`, `--pp-dur-panel: 260ms;`, `--pp-dur-draw: 260ms;`.
2. **Tactile Press Feedback:**
   - Apply `:active { transform: scale(0.97); }` (`transition: transform var(--pp-dur-press) var(--pp-ease-out)`) to primary/secondary buttons, game rail pills, voice selector cards, and LFG role claim buttons. Never use `transition: all`.
3. **Directional Tab Panel Transition (`DiscordPreview` & `CommandsDirectory`):**
   - Track tab index direction (`-1` left / `+1` right) in `DiscordPreview` and animate incoming tab panel wrapper with a subtle CSS keyframe (`from { opacity: 0; transform: translateX(calc(var(--dir) * 10px)); } to { opacity: 1; transform: translateX(0); }`, `240ms var(--pp-ease-out)`), matching `interior-tabs` spatial continuity without layout reflow.
   - Smooth tab highlight transitions on `.MuiTab-root` (`background-color`, `color` over `150ms`).
4. **Copy-to-Clipboard Self-Drawing Check (`SetupChip`, `CommandsDirectory`, `CopyInviteButton`):**
   - Stack idle (`CopyIcon`) and success (`CheckIcon`) in a single CSS grid cell (`grid-area: 1 / 1`) so button width never shifts.
   - Cross-fade (`opacity` + `scale(0.92)` → `1`) and animate the check path `stroke-dashoffset: 1 → 0` over `260ms var(--pp-ease-out)` (`interior-copy-button`).
   - For `CopyInviteButton`, stack idle/copied/error labels in one grid cell as well so the invite card action row never shifts horizontally.
5. **Accessibility (`prefers-reduced-motion: reduce`):**
   - Collapse all keyframe animations, slide distances, press scales, and waveform oscillations to `0ms` / static opacity while keeping every interactive state change and `aria-live` announcement intact.

---

## 6. Left to the Builder

- Exact SVG path coordinates and gradient stop nuances for `logo.svg`, `logo-transparent.svg`, `patch-cover.svg`, and `banner.svg` (within the geometry/safe-zone bounds specified in Section 5.1).
- Exact desktop pixel height of `.chat-window` within `560px–600px` after removing the inner game chip row.
- Whether the hoisted game rail lives inside `DiscordPreview` (top wrapper) or as a sibling inside `HomeInteractive` / `OpeningSection`, provided `HomeInteractive` cleanly coordinates state without DOM queries and mobile layout stacks cleanly.
- Exact `og-preview.png` and `logo-discord.png` rasterization script (e.g., Python + Pillow/Playwright/headless browser) — temporary scripts go in conversation scratch, not committed to repo.
- Exact wording refinements for the 2–3 new short i18n labels (`setupChipHint`, `gamesRailLabel`, `anatomy*` labels), keeping consistent PatchPulse RU/EN tone and zero em-dashes in UI microcopy.
