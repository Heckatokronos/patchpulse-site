# PatchPulse Site & Bot Icons Design Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign PatchPulse's brand icons/export assets, un-nest the Hero Discord preview with a hoisted 6-game rail and `/setup` copy chip, replace hardcoded dark graphics with theme-aware interactive SVG components, unify section typography/icons, and add GPU-composited Screenrove micro-interactions.

**Architecture:** All changes live inside the existing FSD structure of `patchpulse-web` (`shared` → `features` → `widgets` → `views` → `app`) plus static asset exports in `public/assets/`. Visual polish uses existing `--pp-*` Material You / Liquid Glass CSS tokens, native React/SVG components, and zero new npm packages so strict nonce CSP and fast SSR remain intact.

**Tech Stack:** Next.js 16.5.2, React 19.3.1, TypeScript 5.9, MUI v9.6.0, CSS Custom Properties (Material Design 3 + iOS Liquid Glass), SVG, Headless Chromium (`C:\Program Files\imput\Helium\Application\chrome.exe`) for local PNG rasterization, Python 3.15 for local static checks, Node 26 CI for `typecheck`, `build`, `test:unit`, `test:review`.

**Spec:** `docs/superpowers/specs/2026-12-26-site-icons-design-upgrade-design.md`

## Global Constraints

- Zero new npm dependencies (`package.json` and `package-lock.json` remain untouched).
- Preserve strict per-request nonce CSP without `'unsafe-inline'` in `script-src` (`src/proxy.ts`, `tests/review.test.cjs`).
- Preserve exact `<p class="opening-note">...</p>` SSR contract checked by `tests/review.test.cjs`.
- Preserve zero-FOUC Light/System SSR (`data-theme="system"` + CSS vars) and WCAG AA `>= 4.5:1` contrast across all Material You seeds (`tests/unit.test.mjs`).
- Every updated surface must support Material Dark, Material Light, custom Material You seeds, iOS Liquid Glass Dark/Light, `@media (prefers-reduced-transparency: reduce)`, and `@media (prefers-reduced-motion: reduce)`.
- Respect FSD layer boundaries (`shared` never imports from `entities`/`features`/`widgets`; `widgets` coordinate via `views/home/ui/HomeInteractive.tsx`).
- Every new UI string must be typed in `src/shared/lib/i18n/types.ts` and populated in both `ru.ts` and `en.ts`.
- Keep Discord message emoji inside `.dc-card` simulated bot output; replace raw OS emoji only in site UI controls (`SiteHeader`, `FeaturesShowcase`, `MiniClashPreview`, `TtsVoiceLab`, `CopyInviteButton`, `CommandsDirectory`, `SetupCopyChip`).
- Only animate `transform`, `opacity`, and `stroke-dashoffset`; never `transition: all` or layout properties (`width`/`height`/`margin`).
- Keep temporary rasterization/check scripts out of the git repo (write any scratch helpers to conversation scratch dir, never commit them).

## Review Focus

1. **RU/EN dictionary drift or missing key** → breaks `tsc --noEmit` or renders `undefined` in one locale. Pinned in Task 2 and Task 5 by recursive RU/EN key-parity test in `tests/unit.test.mjs` and local Python check.
2. **Breaking `<p class="opening-note">...</p>` SSR regex in `tests/review.test.cjs`** → fails CI integration suite. Pinned in Task 3 and Task 5 via contract assertion on `OpeningSection.tsx`.
3. **`CopySelectionGuard` blocking copy/fallback selection on `/setup` chip or `CopyInviteButton`** → user cannot copy when Clipboard API fails. Pinned in Task 3 and Task 5 (`data-allow-copy="true"` + explicit focus/select fallback).
4. **Stale audio closure or `NaN`/`Infinity` progress in `TtsVoiceLab` on rapid voice switching** → broken waveform progress bar or state update after unmount. Pinned in Task 4 (`playSeqRef` guard + `Number.isFinite(audio.duration) && audio.duration > 0` clamping + listener cleanup).
5. **Discord circular avatar mask or bottom-right online status dot clipping the amber ping dot in `logo.svg`** → clipped/illegible bot avatar at 32px or favicon at 16px. Pinned in Task 1 (geometric safe-zone verification `dist + r <= 215 < 256` and visual inspection at 16px, 32px circle, and 512px).

---

### File Map

| File | Action | Responsibility |
|---|---|---|
| `public/assets/logo.svg` | Modify | Full-bleed `512×512` brand mark (66% pulse silhouette, safe-zone amber dot, no nested box) |
| `public/assets/logo-transparent.svg` | Modify | Rounded squircle (`rx=112`) transparent overlay mark synced 1:1 with `logo.svg` |
| `public/assets/logo-discord.png` | Create | Crisp `512×512` PNG rasterization of `logo.svg` ready for Discord Developer Portal |
| `public/assets/og-preview.png` | Modify | Regenerated `1200×630` OpenGraph card using the new brand mark |
| `public/assets/patch-cover.svg` | Modify | Updated dark teal-slate fallback cover for news articles without external artwork |
| `public/assets/banner.svg` | Modify | Updated `1200×420` dark teal-slate waveform banner harmonized with the new mark |
| `src/shared/ui/Icons.tsx` | Create | Uniform `1.5px`-stroke vector icon components (`PlayIcon`, `StopIcon`, `SpinnerIcon`, `CopyIcon`, `CheckIcon`, `DocumentIcon`, `TrophyIcon`, `VolumeIcon`, `ShieldCheckIcon`, `MenuIcon`, `CloseIcon`, `TerminalIcon`) |
| `src/shared/index.ts` | Modify | Re-export all shared icon components |
| `src/shared/lib/i18n/types.ts` | Modify | Add typed keys for setup chip, hoisted game rail, status dot labels, anatomy diagram, waveform aria |
| `src/shared/lib/i18n/locales/ru.ts` | Modify | Populate Russian copy for new keys; remove leading emoji from `miniClashChip` and `copiedBtn` |
| `src/shared/lib/i18n/locales/en.ts` | Modify | Populate English copy for new keys; remove leading emoji from `miniClashChip` and `copiedBtn` |
| `src/app/globals.css` | Modify | Motion tokens, tactile press, directional tab slide, copy-check stroke draw, hoisted game rail styles, unified `.band-head h2` scale, `88px` band rhythm + hairline border, Liquid Glass + reduced-motion overrides |
| `src/widgets/header/ui/SiteHeader.tsx` | Modify | Use `MenuIcon` and `CloseIcon` from `@/shared` |
| `src/widgets/opening/ui/SetupCopyChip.tsx` | Create | Copyable monospace `/setup` quick-start chip with stacked icon cross-fade + self-drawing check |
| `src/widgets/opening/ui/OpeningSection.tsx` | Modify | Render `SetupCopyChip` below CTAs; keep `<p className="opening-note">{liveSummary}</p>` intact |
| `src/widgets/discord-preview/ui/DiscordPreview.tsx` | Modify | Hoist 6-game selector rail above `.chat-window`, simplify `.chat-bar` status badge to calm dot, add directional tab panel slide transition |
| `src/widgets/discord-preview/ui/tabs/NewsPreviewTab.tsx` | Modify | Remove inner 6-game chip row so `.dc-card` matches authentic Discord embed anatomy |
| `src/widgets/features-showcase/ui/PatchAnatomyGraphic.tsx` | Create | Theme-aware localized SVG/CSS schematic of a PatchPulse update card |
| `src/widgets/features-showcase/ui/FeaturesShowcase.tsx` | Modify | Swap static `patch-cover.svg` for `PatchAnatomyGraphic`; replace 4 inline SVGs with shared icons |
| `src/features/clash-lfg/ui/MiniClashPreview.tsx` | Modify | Use `VolumeIcon` in chip instead of raw `🔊`; add tactile press class on role claim buttons |
| `src/features/tts-playground/ui/TtsWaveformGraphic.tsx` | Create | Theme-aware reactive SVG waveform + bottom progress track driven by `playState` & `progress` |
| `src/features/tts-playground/ui/TtsVoiceLab.tsx` | Modify | Wire `TtsWaveformGraphic`, track audio playback `progress` safely via `timeupdate`, swap `▶`/`⏹` for `PlayIcon`/`StopIcon`/`SpinnerIcon` |
| `src/features/commands-filter/ui/CommandsDirectory.tsx` | Modify | Align `h2` with `.band-head h2` scale, upgrade row copy button to stacked `CopyIcon`/`CheckIcon` with draw transition, add subtle category transition |
| `src/features/invite-copy/ui/CopyInviteButton.tsx` | Modify | Single-grid-cell stacked labels + `CopyIcon`/`CheckIcon` (zero width jump on copy) |
| `tests/unit.test.mjs` | Modify | Add static tests for RU/EN dictionary parity, SVG asset well-formedness & safe-zone bounds, and `.opening-note` contract |

---

### Task 1: Brand SVG Assets & Synchronized PNG Exports

**Files:**
- Modify: `public/assets/logo.svg`
- Modify: `public/assets/logo-transparent.svg`
- Modify: `public/assets/patch-cover.svg`
- Modify: `public/assets/banner.svg`
- Create: `public/assets/logo-discord.png`
- Modify: `public/assets/og-preview.png`

**Interfaces:**
- Consumes: Palette tokens from `src/app/globals.css` (`#0e1416`, `#142126`, `#6ee0d4`, `#1fc8b8`, `#eef6f7`, `#f0b34c`).
- Produces: Canonical `public/assets/logo.svg` (used by `layout.tsx` favicon, `SiteHeader`, `DiscordPreview`, `InstallSection`), `logo-transparent.svg`, `logo-discord.png` (`512×512`), `og-preview.png` (`1200×630`), `patch-cover.svg` (`800×320`), `banner.svg` (`1200×420`).

- [ ] **Step 1: Write local verification script in conversation scratch to assert SVG safe-zone geometry and PNG dimensions (fails on current `logo.svg` & missing `logo-discord.png`)**

Create `<scratch>/verify_assets.py` asserting:
1. All 4 SVGs parse cleanly with `xml.etree.ElementTree`.
2. `logo.svg` has `viewBox="0 0 512 512"`, contains NO nested inner tile `<rect>` (`x > 0`), pulse path spans `>= 60%` of width (`x_max - x_min >= 307`) with `stroke-width >= 34`, and amber ping circle center `(cx, cy)` with radius `r` satisfies `hypot(cx - 256, cy - 256) + r <= 215` and sits in upper-right quadrant (`cx > 256`, `cy < 256`) away from Discord's bottom-right presence dot.
3. `logo-discord.png` exists with PNG IHDR dimensions `512×512`; `og-preview.png` exists with PNG IHDR dimensions `1200×630`.

- [ ] **Step 2: Run verification script to confirm baseline fails**

Run: `python "<scratch>/verify_assets.py"`
Expected: FAIL (nested inner `<rect>` in `logo.svg`, narrow pulse span, missing `logo-discord.png`).

- [ ] **Step 3: Author `public/assets/logo.svg`, `logo-transparent.svg`, `patch-cover.svg`, and `banner.svg`**

- `logo.svg`: full-bleed `512×512` `#0d1519 → #142126` subtle vertical gradient + soft radial teal glow behind center; bold pulse path spanning `x=86..426` (`width=340`, `66.4%`, `stroke-width="38"`, rounded caps/joins) with crisp `#eef6f7` arms and `#6ee0d4 → #1fc8b8` peak gradient; amber ping dot at `(382, 134)`, `r="34"`, `#f0b34c` with `#0f191e` knockout stroke `16px` (radial outer edge `208.9px <= 215px`).
- `logo-transparent.svg`: `512×512` transparent canvas with rounded squircle `x="32" y="32" width="448" height="448" rx="112"` carrying the exact same pulse path, gradient, and amber ping dot plus a subtle `rgba(110, 224, 212, 0.24)` `stroke-width="6"` edge.
- `patch-cover.svg`: `800×320` updated dark teal-slate `#0e1416 → #162227` fallback graphic with crisp teal/amber accent lines and rounded `12px` card blocks.
- `banner.svg`: `1200×420` updated dark teal-slate `#0d1519 → #142126` banner matching the new `#6ee0d4` / `#f0b34c` palette.

- [ ] **Step 4: Rasterize `public/assets/logo-discord.png` (`512×512`) and `public/assets/og-preview.png` (`1200×630`) via headless Chromium and visually inspect them**

- Create temporary `<scratch>/render_logo.html`, `<scratch>/render_og.html` (referencing the new `logo-transparent.svg` mark inline so OG preview matches `logo.svg` 1:1), and `<scratch>/logo_preview_sheet.html` showing the new icon at `16px`, `28px` rounded-7px, `32px` Discord circle + green presence dot, and `128px`.
- Render PNGs via `"C:\Program Files\imput\Helium\Application\chrome.exe" --headless --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=W,H --screenshot=...`.
- Inspect `logo-discord.png`, `og-preview.png`, and `<scratch>/logo_preview_sheet.png` using `read_file` to verify crisp legibility at every size.

- [ ] **Step 5: Run verification script and confirm PASS**

Run: `python "<scratch>/verify_assets.py"`
Expected: PASS (all SVGs valid, safe-zone math holds, `logo-discord.png` 512×512, `og-preview.png` 1200×630).

- [ ] **Step 6: Commit Task 1**

```bash
git add public/assets/logo.svg public/assets/logo-transparent.svg public/assets/logo-discord.png public/assets/og-preview.png public/assets/patch-cover.svg public/assets/banner.svg
git commit -m "design(assets): redesign full-bleed brand icon and sync PNG/OG assets"
```

---

### Task 2: Shared Linear UI Icons, i18n Keys, Motion Tokens & Unified Typography

**Files:**
- Create: `src/shared/ui/Icons.tsx`
- Modify: `src/shared/index.ts`
- Modify: `src/shared/lib/i18n/types.ts`
- Modify: `src/shared/lib/i18n/locales/ru.ts`
- Modify: `src/shared/lib/i18n/locales/en.ts`
- Modify: `src/app/globals.css`
- Modify: `src/widgets/header/ui/SiteHeader.tsx`

**Interfaces:**
- Consumes: Existing `--pp-*` CSS tokens in `src/app/globals.css`, `Dictionary` in `src/shared/lib/i18n/types.ts`.
- Produces:
  - `src/shared/ui/Icons.tsx`: `IconProps = { size?: number; className?: string }`, exporting `PlayIcon`, `StopIcon`, `SpinnerIcon`, `CopyIcon`, `CheckIcon`, `DocumentIcon`, `TrophyIcon`, `VolumeIcon`, `ShieldCheckIcon`, `MenuIcon`, `CloseIcon`, `TerminalIcon` (re-exported via `@/shared`). `CheckIcon` renders `<path pathLength={1} className="pp-check-path" ... />`.
  - New `Dictionary` keys:
    - `opening.setupChipHint`: `"Настройка за 1 мин"` / `"1-min setup"`
    - `opening.setupChipCopyAria`: `"Скопировать команду /setup"` / `"Copy /setup command"`
    - `opening.setupChipCopied`: `"Команда /setup скопирована"` / `"/setup copied"`
    - `preview.gamesRailLabel`: `"6 игр в ленте"` / `"6 live feeds"`
    - `preview.gamesRailAria`: `"Выбор игры для ленты обновлений"` / `"Choose a game feed"`
    - `preview.statusDotLive`: `"Данные бота обновляются в реальном времени"` / `"Live bot data connected"`
    - `preview.statusDotStale`: `"Показан кэшированный снимок бота"` / `"Showing cached bot snapshot"`
    - `preview.statusDotDemo`: `"Демо-режим предпросмотра"` / `"Demo preview mode"`
    - `features.anatomyAria`: `"Схема карточки обновления PatchPulse"` / `"PatchPulse update card anatomy"`
    - `features.anatomyPatchPill`: `"Патч 26.24"` / `"Patch 26.24"`
    - `features.anatomySectionOne`: `"Баланс чемпионов"` / `"Champion balance"`
    - `features.anatomySectionTwo`: `"Системные правки"` / `"System changes"`
    - `features.anatomyReadMore`: `"Подробнее"` / `"Read more"`
    - `features.anatomyThreadBadge`: `"Авто-ветка"` / `"Auto-thread"`
    - `tts.waveformAria`: `"Аудио-волна воспроизведения голоса"` / `"Voice playback audio waveform"`
  - Cleaned emoji-free UI control labels:
    - `features.miniClashChip`: `"Clash-Voice · Автособытие"` / `"Clash-Voice · Auto-event"` (paired with `VolumeIcon`).
    - `install.copiedBtn`: `"Скопировано"` / `"Copied"` (paired with `CheckIcon`).
  - CSS utility classes & tokens in `src/app/globals.css`:
    - `--pp-ease-out`, `--pp-dur-press`, `--pp-dur-hover`, `--pp-dur-panel`, `--pp-dur-draw`
    - `.pp-pressable` (`:active { transform: scale(0.97); }`)
    - `.pp-copy-stack`, `.pp-copy-icon`, `.pp-check-path` (stacked single-grid-cell icon/label cross-fade + `260ms` stroke-dashoffset draw)
    - `.pp-tab-stage` (`@keyframes ppTabSlideIn` driven by `--tab-dir`)
    - `.preview-stage`, `.game-rail`, `.game-rail-label`, `.game-rail-list`, `.game-pill`, `.game-pill-dot`
    - `.setup-chip`, `.setup-chip-cmd`, `.setup-chip-hint`
    - `.chat-status-dot` (`.is-live`, `.is-stale`, `.is-demo`)
    - `.patch-anatomy`, `.tts-wave-svg`, `.tts-wave-bar`, `.tts-wave-progress`
    - Unified `section.band` (`padding: 88px 0; border-top: 1px solid var(--pp-line);`), `.opening` (`padding: 56px 0 48px;`), Liquid Glass adaptations, and comprehensive `@media (prefers-reduced-motion: reduce)`.

- [ ] **Step 1: Add RU/EN key-parity and zero-em-dash test to `<scratch>/verify_i18n_and_css.py` and run to confirm it checks the new keys**

Script checks that `types.ts`, `ru.ts`, and `en.ts` all contain the exact new keys listed above, no orphaned keys exist between `ru.ts` and `en.ts`, and `globals.css` has balanced braces and `@media (prefers-reduced-motion: reduce)`.
Run: `python "<scratch>/verify_i18n_and_css.py"`
Expected: FAIL (missing new keys and CSS tokens).

- [ ] **Step 2: Create `src/shared/ui/Icons.tsx` and export all icons from `src/shared/index.ts`**

All icons use `width={size}`, `height={size}`, `viewBox="0 0 20 20"` (or `0 0 16 16` consistently — standardize every icon to `viewBox="0 0 20 20"`, `fill="none"`, `stroke="currentColor"`, `strokeWidth="1.5"`, `strokeLinecap="round"`, `strokeLinejoin="round"`, `aria-hidden="true"`). `CheckIcon` sets `pathLength={1}` and `className="pp-check-path"`.

- [ ] **Step 3: Update `src/shared/lib/i18n/types.ts`, `ru.ts`, and `en.ts` with exact typed keys**

Add all keys from the Interfaces block cleanly in both `ru.ts` and `en.ts`. Update `features.miniClashChip` and `install.copiedBtn` to drop raw `🔊 ` and ` ✓`.

- [ ] **Step 4: Add motion tokens, new component classes, unified band rhythm, Liquid Glass rules, and reduced-motion block to `src/app/globals.css`**

Keep existing rules intact except intentional updates (`section.band` desktop padding `88px 0` + `border-top: 1px solid var(--pp-line)`, `.opening` desktop padding `56px 0 48px`, `.chat-window` desktop `height: 588px`). Ensure Liquid Glass styles `.setup-chip`, `.game-rail`, and `.patch-anatomy` cleanly and respect `@media (prefers-reduced-transparency: reduce)`.

- [ ] **Step 5: Update `src/widgets/header/ui/SiteHeader.tsx` to use `MenuIcon` and `CloseIcon` from `@/shared`**

Replace the inline hamburger `<svg>` with `<MenuIcon size={16} />` and drawer `✕` span with `<CloseIcon size={16} />`.

- [ ] **Step 6: Run verification check to confirm PASS**

Run: `python "<scratch>/verify_i18n_and_css.py"`
Expected: PASS.

- [ ] **Step 7: Commit Task 2**

```bash
git add src/shared/ui/Icons.tsx src/shared/index.ts src/shared/lib/i18n/types.ts src/shared/lib/i18n/locales/ru.ts src/shared/lib/i18n/locales/en.ts src/app/globals.css src/widgets/header/ui/SiteHeader.tsx
git commit -m "feat(ui): add shared linear icon set, motion tokens, and unified section rhythm"
```

---

### Task 3: Hero & Live Discord Preview Upgrade (Hoisted 6-Game Rail, `/setup` Copy Chip, Directional Tabs)

**Files:**
- Create: `src/widgets/opening/ui/SetupCopyChip.tsx`
- Modify: `src/widgets/opening/ui/OpeningSection.tsx`
- Modify: `src/widgets/discord-preview/ui/DiscordPreview.tsx`
- Modify: `src/widgets/discord-preview/ui/tabs/NewsPreviewTab.tsx`

**Interfaces:**
- Consumes: `CopyIcon`, `CheckIcon`, `TerminalIcon` from `@/shared`; `GAME_KEYS`, `GameKey` from `@/shared`; `GAME_META` from `@/entities/news`; new i18n keys (`opening.setupChip*`, `preview.gamesRail*`, `preview.statusDot*`); CSS classes `.setup-chip`, `.pp-copy-stack`, `.pp-pressable`, `.preview-stage`, `.game-rail`, `.game-pill`, `.chat-status-dot`, `.pp-tab-stage`.
- Produces:
  - `SetupCopyChip()`: accessible `<button type="button" className="setup-chip pp-pressable" data-allow-copy="true">` copying `"/setup"` to clipboard with stacked `CopyIcon`/`CheckIcon`, 1.8s revert timer cleaned on unmount, `role="status" aria-live="polite"` announcement, and inline selectable `<code>` fallback if clipboard fails.
  - `OpeningSection({ previewSlot })`: retains `<p className="opening-note">{liveSummary}</p>` verbatim; adds `SetupCopyChip` directly beneath the CTA `Stack`; applies `pp-pressable` to CTA buttons.
  - `DiscordPreview({ activeTab, onTabChange, containerRef })`: wraps hoisted `.game-rail` (all 6 games with `--pp-<game>` dots; clicking selects game & switches `tab` to `"news"`) + `.chat-window` inside `<div className="preview-stage" ref={containerRef} id="live-preview">`; replaces `LIVE` MUI Chip with calm `.chat-status-dot`; tracks `tabDir` (`-1` / `1`) on tab switch to render directional `.pp-tab-stage` slide-fade.
  - `NewsPreviewTab({ game, article, onOpenArticle })`: drops `onSelectGame` prop and inner 6-game `<Chip>` row cleanly.

- [ ] **Step 1: Add Task 3 contract assertions to `<scratch>/verify_hero_contract.py` and run to confirm baseline fails**

Checks:
1. `OpeningSection.tsx` renders `<p className="opening-note">` AND `<SetupCopyChip`.
2. `SetupCopyChip.tsx` includes `data-allow-copy="true"`, `navigator.clipboard.writeText("/setup")`, `aria-live="polite"`, and cleanup timer.
3. `NewsPreviewTab.tsx` no longer imports `Chip` or renders `GAME_KEYS.map`.
4. `DiscordPreview.tsx` renders `game-rail` above `chat-window`, uses `chat-status-dot`, and updates `tabDir` on tab switch.
Run: `python "<scratch>/verify_hero_contract.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Create `src/widgets/opening/ui/SetupCopyChip.tsx`**

Implement copyable `/setup` command chip using `TerminalIcon`, `CopyIcon`, `CheckIcon`, single-grid-cell `.pp-copy-stack` with `data-copied={copied ? "true" : "false"}`, `data-allow-copy="true"`, and unmount timer cleanup.

- [ ] **Step 3: Update `src/widgets/opening/ui/OpeningSection.tsx`**

Add `className="pp-pressable"` to both CTA buttons, render `<SetupCopyChip />` below the CTA `Stack`, and keep `<p className="opening-note">{liveSummary}</p>` untouched so `review.test.cjs` regex passes verbatim.

- [ ] **Step 4: Update `src/widgets/discord-preview/ui/tabs/NewsPreviewTab.tsx` and `DiscordPreview.tsx`**

- Remove `onSelectGame` prop, `Chip` import, and inner 6-game chip row from `NewsPreviewTab.tsx`.
- In `DiscordPreview.tsx`, wrap the preview in `.preview-stage` (`ref={containerRef}`, `id="live-preview"`, `scrollMarginTop: "76px"`), render the `.game-rail` strip above `.chat-window` (`aria-label={t.preview.gamesRailAria}`, 6 `<button type="button" className="game-pill pp-pressable">` with `aria-pressed={tab === "news" && game === g}` and `.game-pill-dot` coloured by `GAME_META[g].borderVar`), replace the `LIVE` MUI `Chip` in `.chat-bar` with `<span className="chat-status-dot ..." role="img" aria-label={statusDotLabel} title={statusDotLabel} />`, and track tab order (`TAB_ORDER`) with a `tabDir` state so switching tabs animates `<div key={tab} className="pp-tab-stage" style={{ "--tab-dir": tabDir } as React.CSSProperties}>`.

- [ ] **Step 5: Run contract verification script and confirm PASS**

Run: `python "<scratch>/verify_hero_contract.py"`
Expected: PASS.

- [ ] **Step 6: Commit Task 3**

```bash
git add src/widgets/opening/ui/SetupCopyChip.tsx src/widgets/opening/ui/OpeningSection.tsx src/widgets/discord-preview/ui/DiscordPreview.tsx src/widgets/discord-preview/ui/tabs/NewsPreviewTab.tsx
git commit -m "feat(hero): hoist 6-game rail above preview, add /setup copy chip, and directional tabs"
```

---

### Task 4: Adaptive Theme-Aware Graphics (`PatchAnatomyGraphic`, Live `TtsWaveformGraphic`) & Icon Cleanup

**Files:**
- Create: `src/widgets/features-showcase/ui/PatchAnatomyGraphic.tsx`
- Modify: `src/widgets/features-showcase/ui/FeaturesShowcase.tsx`
- Modify: `src/features/clash-lfg/ui/MiniClashPreview.tsx`
- Create: `src/features/tts-playground/ui/TtsWaveformGraphic.tsx`
- Modify: `src/features/tts-playground/ui/TtsVoiceLab.tsx`

**Interfaces:**
- Consumes: `DocumentIcon`, `TrophyIcon`, `VolumeIcon`, `ShieldCheckIcon`, `PlayIcon`, `StopIcon`, `SpinnerIcon` from `@/shared`; `features.anatomy*` and `tts.waveformAria` i18n keys.
- Produces:
  - `PatchAnatomyGraphic()`: localized, theme-aware mini PatchPulse card anatomy (`--pp-surface-low`, `--pp-panel-hi`, `--pp-teal`, `--pp-primary-container`, `--pp-ink`) replacing `patch-cover.svg` inside `FeaturesShowcase`.
  - `TtsWaveformGraphic({ playState, progress }: { playState: "idle" | "loading" | "playing"; progress: number })`: theme-aware SVG equalizer + pulse line + bottom `scaleX(progress)` bar, animating only `transform`/`opacity` under `playState === "playing"` and frozen under `prefers-reduced-motion: reduce`.

- [ ] **Step 1: Add Task 4 checks to `<scratch>/verify_graphics_and_tts.py` and run to confirm baseline fails**

Checks:
1. `FeaturesShowcase.tsx` uses `<PatchAnatomyGraphic />` and imports `DocumentIcon`, `TrophyIcon`, `VolumeIcon`, `ShieldCheckIcon` from `@/shared` (no raw `<svg>` blocks left in `FeaturesShowcase.tsx`, no static `patch-cover.svg` in Spotlight).
2. `MiniClashPreview.tsx` renders `<VolumeIcon` inside chip `icon` prop and applies `pp-pressable`.
3. `TtsVoiceLab.tsx` renders `<TtsWaveformGraphic`, guards `audio.duration` with `Number.isFinite(audio.duration) && audio.duration > 0` before computing `progress`, resets `progress` to `0` on `stopAudio`/voice switch/`ended`/`error`, cleans up audio listeners on unmount, and uses `PlayIcon`/`StopIcon`/`SpinnerIcon` (no `▶` or `⏹` raw emoji).
Run: `python "<scratch>/verify_graphics_and_tts.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Create `src/widgets/features-showcase/ui/PatchAnatomyGraphic.tsx` and update `FeaturesShowcase.tsx`**

Build clean localized card-anatomy visual using CSS custom properties only (zero hardcoded dark hex fills). Replace the 4 inline `<svg>` icons in `FeaturesShowcase.tsx` with `DocumentIcon`, `TrophyIcon`, `VolumeIcon`, `ShieldCheckIcon` from `@/shared`, and render `<PatchAnatomyGraphic />` inside `.spotlight-media`.

- [ ] **Step 3: Update `src/features/clash-lfg/ui/MiniClashPreview.tsx`**

Pass `icon={<VolumeIcon size={13} />}` to the Clash-Voice `Chip` (with crisp icon spacing/color) and add `className="pp-pressable"` to role claim buttons.

- [ ] **Step 4: Create `src/features/tts-playground/ui/TtsWaveformGraphic.tsx` and update `TtsVoiceLab.tsx`**

- Implement `TtsWaveformGraphic` with `data-state={playState}` (`idle` | `loading` | `playing`), 18 symmetrical vector equalizer bars + central PatchPulse waveform path coloured via `var(--pp-teal)` and `var(--pp-gold)` on `var(--pp-surface-low)`, and a bottom progress bar driven by `transform: scaleX(${clampedProgress})`.
- In `TtsVoiceLab.tsx`, add `progress` state (`0..1`), attach `timeupdate` listener guarded by `audioRef.current === audio && playSeqRef.current === seq` and `Number.isFinite(audio.duration) && audio.duration > 0`, reset `progress` to `0` in `stopAudio()` and `ended`/`error`, add `className="pp-pressable"` on voice selector cards and Play button, and replace `▶`/`⏹` with `startIcon` (`SpinnerIcon` / `StopIcon` / `PlayIcon`).

- [ ] **Step 5: Run Task 4 verification check and confirm PASS**

Run: `python "<scratch>/verify_graphics_and_tts.py"`
Expected: PASS.

- [ ] **Step 6: Commit Task 4**

```bash
git add src/widgets/features-showcase/ui/PatchAnatomyGraphic.tsx src/widgets/features-showcase/ui/FeaturesShowcase.tsx src/features/clash-lfg/ui/MiniClashPreview.tsx src/features/tts-playground/ui/TtsWaveformGraphic.tsx src/features/tts-playground/ui/TtsVoiceLab.tsx
git commit -m "feat(ui): add theme-aware spotlight anatomy, reactive TTS waveform, and shared icons"
```

---

### Task 5: Copy-Button & Command Table Polish + Unit Tests & Full Verification

**Files:**
- Modify: `src/features/commands-filter/ui/CommandsDirectory.tsx`
- Modify: `src/features/invite-copy/ui/CopyInviteButton.tsx`
- Modify: `tests/unit.test.mjs`

**Interfaces:**
- Consumes: `CopyIcon`, `CheckIcon` from `@/shared`; `.pp-copy-stack`, `.pp-pressable`, `.pp-tab-stage` from `src/app/globals.css`.
- Produces:
  - Unified `h2` scale in `CommandsDirectory.tsx` (plain `<h2>` inheriting `.band-head h2` without smaller inline override), stacked `CopyIcon`/`CheckIcon` with self-drawing check per row, directional/clean filter transition.
  - Zero-layout-shift `CopyInviteButton.tsx` stacking idle/copied/error labels + `CopyIcon`/`CheckIcon` in a single CSS grid cell.
  - Permanent unit tests in `tests/unit.test.mjs` verifying RU/EN dictionary parity, `logo.svg` safe-zone bounds, SVG asset well-formedness, and `.opening-note` SSR contract in `OpeningSection.tsx`.

- [ ] **Step 1: Update `src/features/commands-filter/ui/CommandsDirectory.tsx`**

Replace the inline-sized `<Typography variant="h2" sx={{ fontSize: ... }}>` with `<h2>{t.commands.heading}</h2>` and `<p>{t.commands.sub}</p>` so it inherits `.band-head h2` and `.band-head p` identically to Features, TTS, and Changelog. Replace the row copy button's inline `<svg>` conditional swap with `.pp-copy-stack` wrapping `<CopyIcon size={13} />` and `<CheckIcon size={13} />` (`data-copied={isCopied ? "true" : "false"}`), and wrap `.cmd-table` rows with a lightweight `key={cat}` `.pp-tab-stage` container (`--tab-dir` tracked across `COMMAND_FILTER_KEYS`).

- [ ] **Step 2: Update `src/features/invite-copy/ui/CopyInviteButton.tsx`**

Use a single-grid-cell `.pp-copy-stack` inside the button containing the idle face (`CopyIcon` + `t.install.copyBtn`), copied face (`CheckIcon` + `t.install.copiedBtn`), and error face (`t.install.copyErrBtn`), controlled via `data-state={status}` so button width never jumps when toggled. Add `className="pp-pressable"`. Keep the existing `data-allow-copy="true"` selectable `<input>` fallback on clipboard error.

- [ ] **Step 3: Add regression tests to `tests/unit.test.mjs`**

Add three fast Node unit tests importing `ruDictionary`, `enDictionary`, and reading `public/assets/*.svg` + `OpeningSection.tsx`:
1. `RU and EN i18n dictionaries share identical nested keys and non-empty strings`.
2. `Brand SVG assets are well-formed and logo.svg amber dot stays inside Discord circle safe zone`.
3. `OpeningSection preserves the <p className="opening-note"> contract required by review.test.cjs`.

- [ ] **Step 4: Run comprehensive local static verification suite (Python AST/import/SVG/CSS/i18n/contract checks)**

Run: `python "<scratch>/verify_all.py"`
Verify:
- Every imported symbol from `@/shared`, `@/entities/*`, `@/features/*`, `@/widgets/*` resolves to a real exported symbol in the target file.
- Zero raw `▶`, `⏹`, `🔊`, `✕` emoji left in UI controls (`SiteHeader`, `FeaturesShowcase`, `MiniClashPreview`, `TtsVoiceLab`, `CopyInviteButton`, `SetupCopyChip`, `CommandsDirectory`).
- Zero `transition: all` in `globals.css`; all `@keyframes` use only `transform`/`opacity`/`stroke-dashoffset`.
- All 4 SVG assets parse cleanly, `logo-discord.png` is `512×512`, `og-preview.png` is `1200×630`.
- `git status` and `git diff --stat` confirm no stray scratch files in the repo and `package.json` is untouched.

- [ ] **Step 5: Commit Task 5**

```bash
git add src/features/commands-filter/ui/CommandsDirectory.tsx src/features/invite-copy/ui/CopyInviteButton.tsx tests/unit.test.mjs docs/superpowers/specs/2026-12-26-site-icons-design-upgrade-design.md docs/superpowers/plans/2026-12-26-site-icons-design-upgrade.md
git commit -m "feat(ui): polish copy buttons, unify command headings, and add design contract tests"
```

- [ ] **Step 6: Final Whole-Branch Review & Push for CI Verification**

Run fresh independent reviewer check over `git diff main..HEAD` (or working branch diff), fix any findings, push to `origin main`, and inspect GitHub Actions CI (`npm run typecheck`, `npm run build`, `npm run test:unit`, `npm run test:review`) before claiming completion.
