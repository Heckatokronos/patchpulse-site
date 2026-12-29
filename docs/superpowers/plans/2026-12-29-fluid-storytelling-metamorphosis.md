# PatchPulse Fluid Widescreen & Storytelling Metamorphosis Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade PatchPulse's website from a narrow `1060px` static card stack to a fluid widescreen (`1440–1560px`) Notion × Vonder.ai storytelling experience with one sticky morphing PatchPulse stage (`Discord ↔ live Web Audio TTS Studio`), real-time audio-reactive TTS playback animation, Screenrove-grounded kinetic typography, and widescreen 2-column command & sticky-changelog sections.

**Architecture:** All changes remain strictly inside `patchpulse-web`'s FSD layers (`shared` → `features` → `widgets` → `views` → `app`) with zero new npm dependencies. Desktop sticky storytelling and mobile linear stacking share one single DOM tree ordered via CSS `grid-template-areas` (`> 960px` vs `<= 960px`) for zero SSR hydration mismatch. Pure logic (`resolveActiveChapter`, `computeSpectrumBars`, `formatAudioTime`) is isolated in pure TypeScript modules directly testable by Node 26 native TypeScript tests.

**Tech Stack:** Next.js 16.5.2, React 19.3.1, TypeScript 5.9, MUI v9.6.0, Web Audio API (`AnalyserNode` with graceful CSS fallback), CSS Custom Properties (Material Design 3 + iOS Liquid Glass), Python 3.15 for local verification, Node 26 GitHub Actions CI (`tsc --noEmit`, `next build`, `test:unit`, `test:review`).

**Spec:** `docs/superpowers/specs/2026-12-29-fluid-storytelling-metamorphosis-design.md`

## Global Constraints

- Zero new npm dependencies (`package.json` and `package-lock.json` remain untouched).
- Preserve strict per-request nonce CSP without `'unsafe-inline'` in `script-src` (`src/proxy.ts`, `tests/review.test.cjs`).
- Preserve exact `<p className="opening-note">{liveSummary}</p>` in `src/widgets/opening/ui/OpeningSection.tsx` (`tests/review.test.cjs`, `tests/unit.test.mjs`).
- Maintain strict FSD boundaries (`shared` never imports upward; no widget imports a sibling widget — cross-widget composition stays in `src/views/home/ui/HomeInteractive.tsx`).
- Zero SSR/client hydration mismatch: one single DOM tree ordered via CSS `grid-template-areas`, never swapping `DiscordPreview`/`TtsVoiceLab` via `useMediaQuery`.
- Never put `overflow: hidden`, `overflow: auto`, or `content-visibility: auto` on ancestors of `position: sticky` elements (`body` uses `overflow-x: clip`; `#blog` does not use `content-visibility: auto`).
- Hero `<h1>` and initial `DiscordPreview` mount at `opacity: 1` (zero LCP delay); never use `transition: all`.
- Full WCAG AA `>= 4.5:1` contrast across Dark, Light, and custom Material You seeds (no `opacity: 0.44` dimming on inactive chapters); full support for iOS Liquid Glass, `prefers-reduced-motion: reduce`, and `prefers-reduced-transparency: reduce`.
- Zero em-dashes (`—`) in RU/EN marketing copy; uniform informal RU «ты» outside formal legal modals.

## Review Focus

1. **`position: sticky` silently broken by ancestor `overflow: hidden` or `content-visibility: auto`** → sticky `.story-stage-col` or `.changelog-intro` stops sticking on desktop. Pinned in Task 1 & Task 5 (CSS contract checks `body { overflow-x: clip }`, `#blog` excluded from `content-visibility: auto`, `.story-shell` clean).
2. **Active TTS audio killed mid-sentence by scroll-sync or AudioContext autoplay/Safari restriction** → user clicks play in Chapter 03 and audio cuts off on micro-scroll or throws in restricted browsers. Pinned in Task 3 & Task 4 (`try/catch` Web Audio fallback + `isTtsActive` scroll lock in `HomeInteractive`, releasing cleanly on manual pill click or scrolling past `.story-shell`).
3. **Sticky stage vertical overflow on `1280×720` / `1366×768` laptops or `901–960px` breakpoint mismatch** → bottom `/clash_lfg` buttons or `.chat-composer` clip below fold. Pinned in Task 1 (`.chat-window` capped via `clamp(420px, calc(100svh - 220px), 560px)`, unified `960px` breakpoint, `@media (max-height: 620px)` sticky fallback).
4. **Hero LCP regression or screen-reader word fragmentation from `WordReveal`** → initial `<h1>` hidden at `opacity: 0` or screen reader spells out 15 separate `<span>` fragments. Pinned in Task 1 & Task 4 (`WordReveal` keeps `.sr-only` full text + `aria-hidden="true"` spans; Hero `<h1>` does NOT use `WordReveal`).
5. **Scroll-sync fighting manual user clicks or triggering flicker during smooth anchor jumps (`#tts`, `.stage-rail`)** → clicking `/status` snaps back to `news`, or jumping from Hero to `#tts` flashes Ch 01 and Ch 02 along the way. Pinned in Task 4 (`prevChapterRef` diff check + `650ms` programmatic scroll lock + desktop-only `> 960px` scroll-sync).

---

### File Map

| File | Action | Responsibility |
|---|---|---|
| `src/shared/ui/WordReveal.tsx` | Create | Per-word blur+rise reveal (`interior-text-reveal`, `520ms cubic-bezier(0.23, 1, 0.32, 1)`, capped stagger, `.sr-only` full text, instant under reduced motion) |
| `src/shared/ui/ScrollReveal.tsx` | Create | Lightweight viewport reveal (`18px` Y + opacity `420ms`, `once: true`, instant under reduced motion) |
| `src/shared/index.ts` | Modify | Re-export `WordReveal` and `ScrollReveal` |
| `src/widgets/header/ui/SiteHeader.tsx` | Modify | `.wrap-wide` full-width navbar + passive rAF 2px scroll-progress bar (`scaleX`) |
| `src/app/globals.css` | Modify | Fluid `.wrap` (`1440px`) / `.wrap-wide` (`1560px`), `overflow-x: clip`, giant display type scale, unified `960px` breakpoint, `.story-shell` `grid-template-areas`, `.morph-frame`/`.morph-surface`/ambient halos, `.story-chapter` left focus rail, `.word-reveal`/`.scroll-reveal`, live TTS equalizer/halo/mini-eq CSS, 2-col 2-line `.cmd-grid` at `>= 1100px`, sticky `.changelog-intro`, Liquid Glass + reduced-motion/transparency rules |
| `src/shared/lib/i18n/types.ts` | Modify | Add `opening.scrollCue`, `story` namespace, `tts.speakingStatus`; renumber `05`/`06`/`07` kickers; remove retired static-showcase keys |
| `src/shared/lib/i18n/locales/ru.ts` | Modify | Complete 1:1 RU story/TTS/renumbered copy (zero em-dashes, uniform informal «ты») |
| `src/shared/lib/i18n/locales/en.ts` | Modify | Complete 1:1 EN story/TTS/renumbered copy (zero em-dashes) |
| `src/features/tts-playground/model/audioVisualizer.ts` | Create | Pure `computeSpectrumBars(bins, barCount)`, `formatAudioTime(secs)`, and safe Web Audio `AnalyserNode` session helper |
| `src/features/tts-playground/ui/TtsWaveformGraphic.tsx` | Modify | 32-bar symmetrical live SVG equalizer + vocal-energy glow halo + playhead sweep updated at 60fps via refs (CSS harmonic fallback + reduced-motion safe) |
| `src/features/tts-playground/ui/TtsVoiceLab.tsx` | Modify | Connect `AnalyserNode` rAF loop on same-origin `/api/tts-sample`, expose `onPlayStateChange`, live `mm:ss` timer, animated 3-bar mini-eq badge on active voice |
| `src/widgets/story-showcase/model/story.ts` | Create | Pure `STORY_CHAPTER_ORDER`, `StoryChapterId`, `resolveActiveChapter(...)`, `chapterToStageTarget(...)` |
| `src/widgets/story-showcase/ui/StoryChapters.tsx` | Create | 4 narrative chapters (`#features`, `#clash`, `#tts`, `#profile`) with `WordReveal` headings, left accent rail, interactive chapter controls, mobile stage jump |
| `src/widgets/story-showcase/ui/MorphStage.tsx` | Create | Sticky `.story-stage-col` with `.stage-rail` 4-chapter pill bar, chapter ambient halo, `data-tts-playing`, blur+scale `.morph-surface` for `discordSlot` / `ttsSlot` |
| `src/widgets/story-showcase/index.ts` | Create | Barrel exports for `StoryChapters`, `MorphStage`, and `story.ts` helpers |
| `src/widgets/opening/ui/OpeningSection.tsx` | Modify | Refactor into `.story-hero-text` column preserving `<p className="opening-note">{liveSummary}</p>` verbatim + `opening.scrollCue` |
| `src/widgets/discord-preview/ui/DiscordPreview.tsx` | Modify | Accept optional controlled `activeGame?: GameKey` and `onGameChange?: (next: GameKey) => void` |
| `src/views/home/ui/HomeInteractive.tsx` | Modify | Orchestrate `.story-shell`, desktop scroll-sync, `650ms` programmatic lock, `isTtsActive` audio lock + shell-exit release, controlled `previewTab`/`selectedGame`/`stageMode` |
| `src/views/home/ui/HomePage.tsx` | Modify | Remove redundant standalone `<TtsSection />` (folded into Chapter 03 `#tts`) |
| `src/widgets/features-showcase/*`, `src/widgets/tts-section/*`, `src/features/clash-lfg/ui/MiniClashPreview.tsx` | Delete | Retire superseded static widgets & update `src/features/clash-lfg/index.ts` |
| `src/features/commands-filter/ui/CommandsDirectory.tsx` | Modify | `<WordReveal>` heading, `.cmd-grid` 2-col widescreen layout, Escape clear for Firefox |
| `src/widgets/changelog/ui/ChangelogSection.tsx` | Modify | `<WordReveal>` heading, `<ScrollReveal>` feed, `band-sticky-host` (no `content-visibility: auto`) |
| `src/widgets/install-section/ui/InstallSection.tsx` | Modify | `<WordReveal>` heading, `<ScrollReveal>` panel |
| `src/widgets/footer/ui/SiteFooter.tsx` | Modify | Switch container to `.wrap-wide` |
| `tests/unit.test.mjs` | Modify | Add unit tests for `resolveActiveChapter`, `chapterToStageTarget`, `computeSpectrumBars`, `formatAudioTime`, expanded RU tone check, sticky CSS safety, and updated story contracts |

---

### Task 1: Fluid Widescreen CSS System, Motion Primitives (`WordReveal`, `ScrollReveal`) & Full-Width Progress Header

**Files:**
- Create: `src/shared/ui/WordReveal.tsx`
- Create: `src/shared/ui/ScrollReveal.tsx`
- Modify: `src/shared/index.ts`
- Modify: `src/widgets/header/ui/SiteHeader.tsx`
- Modify: `src/app/globals.css`

**Interfaces:**
- Consumes: Existing `--pp-*` theme tokens and `SiteHeader` navigation structure.
- Produces:
  - `WordReveal({ text: string; as?: "h2" | "h3" | "p" | "span"; className?: string })` exported from `@/shared`.
  - `ScrollReveal({ children: React.ReactNode; className?: string; delayMs?: number })` exported from `@/shared`.
  - Full-width `SiteHeader` with `.wrap-wide` and passive rAF `.scroll-progress-bar` (`scaleX`).
  - Complete fluid widescreen CSS (`.wrap` `1440px`, `.wrap-wide` `1560px`, `body { overflow-x: clip }`, unified `960px` breakpoint, `.story-shell` `grid-template-areas`, `.story-stage-col`, `.stage-rail`, `.morph-frame`, `.morph-surface`, `.story-chapter` left accent rail, `.tts-wave` 32-bar/halo/mini-eq styles, `.cmd-grid` 2-col 2-line rows, sticky `.changelog-intro`, Liquid Glass + reduced-motion/transparency rules).

- [ ] **Step 1: Write RED verifier `<scratch>/verify_task1.py` asserting `WordReveal` (`.sr-only` + `aria-hidden` + `IntersectionObserver`), `ScrollReveal`, `SiteHeader` `.wrap-wide` + scroll progress bar, and all fluid/sticky/TTS/2-col CSS contracts; run to verify FAIL**

Run: `python "<scratch>/verify_task1.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Create `src/shared/ui/WordReveal.tsx` and `src/shared/ui/ScrollReveal.tsx`, and export both from `src/shared/index.ts`**

- `WordReveal`: splits `text.trim().split(/\s+/)` into `<span className="word-reveal-unit" style={{ "--w-i": idx, "--w-step": `${step}ms` }}>` inside an `aria-hidden="true"` wrapper alongside `<span className="sr-only">{text}</span>`. Computes `step = count > 1 ? Math.min(42, Math.floor(380 / (count - 1))) : 0`. Uses `IntersectionObserver` (`threshold: 0.25`, disconnects after first intersection); respects `prefers-reduced-motion: reduce` via CSS (and immediate `visible` if `IntersectionObserver` is absent).
- `ScrollReveal`: wraps children in `<div ref={ref} className={...} data-revealed={revealed ? "true" : "false"}>` using `IntersectionObserver` (`threshold: 0.12`, once).

- [ ] **Step 3: Update `src/widgets/header/ui/SiteHeader.tsx` to `.wrap-wide` and add passive rAF `.scroll-progress-bar`**

Compute `progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0` inside a `requestAnimationFrame`-coalesced passive `scroll` & `resize` listener writing directly to `progressBarRef.current.style.transform = \`scaleX(${progress})\`` (zero React state re-renders on scroll; cleans up listeners and pending rAF on unmount).

- [ ] **Step 4: Update `src/app/globals.css` with fluid widescreen grid, unified `960px` breakpoint, storytelling metamorphosis styles, TTS live visualizer styles, 2-col handbook grid, and sticky changelog**

Check balanced braces, zero `transition: all`, `body { overflow-x: clip }`, `.chat-window` viewport-capped `clamp(420px, calc(100svh - 220px), 560px)` on `> 960px` and `height: auto` on `<= 960px`, `@media (max-height: 620px)` sticky disable, `.band-sticky-host` without `content-visibility: auto`, `.cmd-search-input:focus-visible` `2px solid var(--pp-teal)` + `38px` right padding, `.archive-panel` `padding-left: 132px`, Liquid Glass + `prefers-reduced-transparency` + `prefers-reduced-motion`.

- [ ] **Step 5: Run `<scratch>/verify_task1.py` to confirm GREEN, then commit Task 1**

Run: `python "<scratch>/verify_task1.py"`
Expected: PASS.

```bash
git add src/shared/ui/WordReveal.tsx src/shared/ui/ScrollReveal.tsx src/shared/index.ts src/widgets/header/ui/SiteHeader.tsx src/app/globals.css
git commit -m "feat(layout): add fluid widescreen grid, WordReveal/ScrollReveal motion primitives, and scroll progress header"
```

---

### Task 2: Storytelling i18n Schema & Copy (`types.ts`, `ru.ts`, `en.ts`)

**Files:**
- Modify: `src/shared/lib/i18n/types.ts`
- Modify: `src/shared/lib/i18n/locales/ru.ts`
- Modify: `src/shared/lib/i18n/locales/en.ts`

**Interfaces:**
- Consumes: Approved voice & copy from Spec §5.5.
- Produces: Complete `Dictionary` with `opening.scrollCue`, `story` (`stageAria`, `railLabels`, `jumpToStage`, `chapters.{patches,clash,tts,profile}`), `tts.speakingStatus`, renumbered `05`/`06`/`07` kickers for `commands`/`changelog`/`install`, zero retired `features.*` dead keys, 1:1 RU/EN parity, zero em-dashes (`—`), and uniform informal RU «ты».

- [ ] **Step 1: Write RED verifier `<scratch>/verify_task2.py` checking new `story.*` / `opening.scrollCue` / `tts.speakingStatus` keys, `05`/`06`/`07` kickers, removal of retired `features` section, 1:1 RU/EN nested parity, zero em-dashes, and expanded RU informal-tone guard (`вы`, `вам`, `вас`, `ваш*`, `нажмите`, `подключите`, `выберите`, etc.) outside legal modals; run to verify FAIL**

Run: `python "<scratch>/verify_task2.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Update `src/shared/lib/i18n/types.ts`, `src/shared/lib/i18n/locales/ru.ts`, and `src/shared/lib/i18n/locales/en.ts`**

Add `opening.scrollCue`, `story`, `tts.speakingStatus`; renumber `commands.kicker` (`05`), `changelog.kicker` (`06`), `install.kicker` (`07`); remove retired `features` section so zero dead keys remain.

- [ ] **Step 3: Run `<scratch>/verify_task2.py` to confirm GREEN, then commit Task 2**

Run: `python "<scratch>/verify_task2.py"`
Expected: PASS.

```bash
git add src/shared/lib/i18n/types.ts src/shared/lib/i18n/locales/ru.ts src/shared/lib/i18n/locales/en.ts
git commit -m "copy(i18n): add 4-chapter storytelling and TTS playback strings and renumber sections 01-07"
```

---

### Task 3: Real-Time Audio-Reactive TTS Playback Animation (`audioVisualizer.ts`, `TtsWaveformGraphic`, `TtsVoiceLab`)

**Files:**
- Create: `src/features/tts-playground/model/audioVisualizer.ts`
- Modify: `src/features/tts-playground/ui/TtsWaveformGraphic.tsx`
- Modify: `src/features/tts-playground/ui/TtsVoiceLab.tsx`

**Interfaces:**
- Consumes: Same-origin `/api/tts-sample?voice=...` audio stream, `t.tts.speakingStatus`, CSS classes from Task 1.
- Produces:
  - `computeSpectrumBars(bins: Uint8Array, barCount: number): { bars: number[]; energy: number }` and `formatAudioTime(secs: number): string` in `src/features/tts-playground/model/audioVisualizer.ts`.
  - `TtsWaveformGraphic({ playState, progress, ariaLabel, analyser, hasAudioData })` rendering 32 symmetrical audio-reactive SVG bars, breathing ambient vocal glow halo, travelling playhead sweep, and peak nodes via direct 60fps ref updates (zero React re-renders) with CSS harmonic fallback & `prefers-reduced-motion` safety.
  - `TtsVoiceLab({ onPlayStateChange?: (active: boolean) => void })` with safe `AudioContext` + `AnalyserNode` (`fftSize = 64`, `smoothingTimeConstant = 0.78`), live `mm:ss / mm:ss` timer, animated 3-bar mini equalizer badge on active speaking voice card, and complete cleanup on stop/unmount.

- [ ] **Step 1: Write RED verifier `<scratch>/verify_task3.py` asserting `audioVisualizer.ts` exports (`computeSpectrumBars`, `formatAudioTime`), Web Audio `AnalyserNode` safe try/catch wiring and `onPlayStateChange` in `TtsVoiceLab.tsx`, 32 symmetrical bars + ref-driven rAF + reduced-motion guard in `TtsWaveformGraphic.tsx`, and live timer + mini-eq badge; run to verify FAIL**

Run: `python "<scratch>/verify_task3.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Create `src/features/tts-playground/model/audioVisualizer.ts`**

Implement pure `computeSpectrumBars(bins: Uint8Array, barCount: number)` mapping lower-to-mid vocal frequency bins symmetrically from center outward into normalized `[0.14..1]` heights plus RMS `energy` `[0..1]`, pure `formatAudioTime(secs: number)` (`m:ss` with finite/negative clamping), and `attachAudioAnalyser(audio: HTMLAudioElement)` safely creating `AudioContext` + `MediaElementAudioSourceNode` + `AnalyserNode` inside `try/catch` and returning `{ analyser, cleanup }` or `null`.

- [ ] **Step 3: Upgrade `src/features/tts-playground/ui/TtsWaveformGraphic.tsx` and `src/features/tts-playground/ui/TtsVoiceLab.tsx`**

- `TtsWaveformGraphic`: 32 symmetrical bars (`<rect ref={...} />`), central living pulse path, glowing vocal-energy radial halo (`--tts-energy`), and travelling playhead sweep synced to `progress`. Runs a `requestAnimationFrame` loop ONLY while `playState === "playing"` and not reduced-motion: when `analyser` yields live non-zero bins, drives bar `scaleY` and halo directly via DOM refs; if `analyser` is unavailable or silent during initial buffer, uses smooth CSS harmonic wave animation (`data-reactive="css"` vs `"live"`).
- `TtsVoiceLab`: exposes `onPlayStateChange?: (active: boolean) => void`, tracks `currentTime`/`duration` via `timeupdate`/`loadedmetadata`, displays live `0:02 / 0:06` badge + `t.tts.speakingStatus` + 3-bar `.tts-mini-eq` on the active voice card while playing, and disposes `AudioContext` / `AbortController` / audio element cleanly on stop, switch, or unmount.

- [ ] **Step 4: Run `<scratch>/verify_task3.py` to confirm GREEN, then commit Task 3**

Run: `python "<scratch>/verify_task3.py"`
Expected: PASS.

```bash
git add src/features/tts-playground/model/audioVisualizer.ts src/features/tts-playground/ui/TtsWaveformGraphic.tsx src/features/tts-playground/ui/TtsVoiceLab.tsx
git commit -m "feat(tts): add real-time Web Audio spectrum visualizer, breathing halo, and live playback feedback"
```

---

### Task 4: Unified 4-Chapter Sticky Storytelling Metamorphosis (`story-showcase`, `OpeningSection`, `DiscordPreview`, `HomeInteractive`, `HomePage`) & Retired Widget Cleanup

**Files:**
- Create: `src/widgets/story-showcase/model/story.ts`
- Create: `src/widgets/story-showcase/ui/StoryChapters.tsx`
- Create: `src/widgets/story-showcase/ui/MorphStage.tsx`
- Create: `src/widgets/story-showcase/index.ts`
- Modify: `src/widgets/opening/ui/OpeningSection.tsx`
- Modify: `src/widgets/discord-preview/ui/DiscordPreview.tsx`
- Modify: `src/views/home/ui/HomeInteractive.tsx`
- Modify: `src/views/home/ui/HomePage.tsx`
- Modify: `src/features/clash-lfg/index.ts`
- Delete: `src/widgets/features-showcase/*`, `src/widgets/tts-section/*`, `src/features/clash-lfg/ui/MiniClashPreview.tsx`

**Interfaces:**
- Consumes: `WordReveal` from `@/shared`; `story.*` & `opening.scrollCue` from i18n; `DiscordPreview` (controlled `activeTab`, `activeGame`) & `TtsVoiceLab` (`onPlayStateChange`) composed in `HomeInteractive`.
- Produces:
  - Pure `STORY_CHAPTER_ORDER`, `StoryChapterId`, `StageTarget`, `resolveActiveChapter(entries, viewportHeight, scrollY, fallback)`, `chapterToStageTarget(chapter)` in `src/widgets/story-showcase/model/story.ts`.
  - Unified `.story-shell` (`grid-template-areas: "hero stage" "chapters stage"` on `> 960px`; `"hero" "stage" "chapters"` on `<= 960px`) with zero hydration mismatch, desktop scroll-sync, `650ms` programmatic scroll lock, `isTtsActive` audio lock + shell-exit release, and clean removal of superseded static showcase files.

- [ ] **Step 1: Write RED verifier `<scratch>/verify_task4.py` asserting `story.ts` pure helpers, `StoryChapters.tsx` (`#features`, `#clash`, `#tts`, `#profile`, `<WordReveal>`), `MorphStage.tsx` (`.stage-rail`, `.morph-frame`, `.morph-surface`, `data-chapter`, `data-tts-playing`), `OpeningSection.tsx` `<p className="opening-note">{liveSummary}</p>` + `opening.scrollCue`, controlled `activeGame`/`onGameChange` in `DiscordPreview.tsx`, `HomeInteractive.tsx` scroll-sync + audio lock + `HomePage.tsx` without separate `TtsSection`, and removal of retired widgets; run to verify FAIL**

Run: `python "<scratch>/verify_task4.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Create `src/widgets/story-showcase/` (`model/story.ts`, `ui/StoryChapters.tsx`, `ui/MorphStage.tsx`, `index.ts`)**

- `story.ts`: pure `resolveActiveChapter` selecting `"hero"` when `scrollY < 140` or closest chapter center to `viewportHeight * 0.42` among intersecting chapters; `chapterToStageTarget` mapping `"hero"|"patches" → { mode: "discord", tab: "news" }`, `"clash" → { mode: "discord", tab: "lfg" }`, `"tts" → { mode: "tts" }`, `"profile" → { mode: "discord", tab: "profile" }`.
- `StoryChapters.tsx`: renders the 4 chapters with `.story-chapter` (`data-active={activeChapter === id ? "true" : "false"}`), left vertical focus rail, `<WordReveal as="h2">`, chapter controls (6 game buttons in Ch 01, Clash cup + `/clash_lfg`|`/clash` in Ch 02, 2×2 TTS steps in Ch 03, `/profile lol`|`/status`|`/rotation` in Ch 04), and mobile-only 1-tap `t.story.jumpToStage` action.
- `MorphStage.tsx`: renders `.story-stage-col` (`id="live-preview"`), `.stage-rail` 4-chapter pill switcher, `.morph-frame` (`data-chapter`, `data-mode`, `data-tts-playing`), and `.morph-surface` keyed on `stageMode` (animating only when `hasMorphed === true` so initial LCP mount has zero opacity delay).

- [ ] **Step 3: Update `OpeningSection.tsx`, `DiscordPreview.tsx`, `HomeInteractive.tsx`, `HomePage.tsx`, `src/features/clash-lfg/index.ts`, and remove retired static widget files**

- `OpeningSection.tsx`: renders `.story-hero-text` without an outer `<section className="opening"><div className="wrap opening-grid">`, keeping `<h1>` instant (no `WordReveal`), `SetupCopyChip`, `<p className="opening-note">{liveSummary}</p>`, and `<a href="#features" className="hero-scroll-cue">{t.opening.scrollCue}</a>`.
- `DiscordPreview.tsx`: accept optional `activeGame` & `onGameChange` (falling back to internal state when uncontrolled) and avoid duplicating `id="live-preview"` if `MorphStage` owns the scroll target (or pass `stageId` cleanly).
- `HomeInteractive.tsx`: renders `<section className="story-section"><div className="wrap-wide story-shell">...</div></section>`, wires desktop-only (`window.innerWidth > 960`) scroll listener with rAF + `resolveActiveChapter`, `650ms` programmatic lock on pill/anchor clicks, `isTtsActive` audio lock that releases if `.story-shell`'s bottom passes above `120px`, and manual clicks in `DiscordPreview` never overridden while staying in the same chapter.
- Delete `src/widgets/features-showcase/`, `src/widgets/tts-section/`, and `src/features/clash-lfg/ui/MiniClashPreview.tsx` (removing `MiniClashPreview` export from `src/features/clash-lfg/index.ts`).

- [ ] **Step 4: Run `<scratch>/verify_task4.py` to confirm GREEN, then commit Task 4**

Run: `python "<scratch>/verify_task4.py"`
Expected: PASS.

```bash
git add -A
git commit -m "feat(story): replace static showcase with 4-chapter sticky metamorphosis stage and controlled Discord/TTS sync"
```

---

### Task 5: Widescreen Below-the-Story Polish (`CommandsDirectory`, `ChangelogSection`, `InstallSection`, `SiteFooter`) & Comprehensive Unit Tests (`tests/unit.test.mjs`)

**Files:**
- Modify: `src/features/commands-filter/ui/CommandsDirectory.tsx`
- Modify: `src/widgets/changelog/ui/ChangelogSection.tsx`
- Modify: `src/widgets/install-section/ui/InstallSection.tsx`
- Modify: `src/widgets/footer/ui/SiteFooter.tsx`
- Modify: `tests/unit.test.mjs`

**Interfaces:**
- Consumes: `WordReveal`, `ScrollReveal` from `@/shared`; `resolveActiveChapter`, `chapterToStageTarget` from `src/widgets/story-showcase/model/story.ts`; `computeSpectrumBars`, `formatAudioTime` from `src/features/tts-playground/model/audioVisualizer.ts`.
- Produces:
  - Widescreen 2-column `.cmd-grid` + Firefox `Escape` clear + `<WordReveal>` in `CommandsDirectory`.
  - Sticky left version column (`band-sticky-host`) + `<WordReveal>` + `<ScrollReveal>` in `ChangelogSection`.
  - `<WordReveal>` + `<ScrollReveal>` in `InstallSection` and `.wrap-wide` in `SiteFooter`.
  - Expanded Node 26 unit test suite in `tests/unit.test.mjs` covering `resolveActiveChapter`, `chapterToStageTarget`, `computeSpectrumBars`, `formatAudioTime`, expanded RU tone check, sticky CSS safety, and preserved contracts.

- [ ] **Step 1: Write RED verifier `<scratch>/verify_task5.py` + `<scratch>/verify_all_story.py` asserting all below-the-story widescreen upgrades, zero dead imports across `src/`, and all new tests in `tests/unit.test.mjs`; run to verify FAIL**

Run: `python "<scratch>/verify_task5.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Update `CommandsDirectory.tsx`, `ChangelogSection.tsx`, `InstallSection.tsx`, `SiteFooter.tsx`, and `tests/unit.test.mjs`**

- `CommandsDirectory.tsx`: `<WordReveal as="h2" text={t.commands.heading} />`, wrap mapped `.cmd-row` entries inside `<div className={visible.length === 1 ? "cmd-grid is-single" : "cmd-grid"}>`, add `onKeyDown={(e) => { if (e.key === "Escape" && query) { setQuery(""); } }}` on `.cmd-search-input`.
- `ChangelogSection.tsx`: add `band-sticky-host` to `<section id="blog" className="band band-sticky-host">` (so `content-visibility: auto` does NOT break `.changelog-intro`'s `position: sticky`), `<WordReveal as="h2" text={t.changelog.heading} />`, `<ScrollReveal className="changelog-feed">`.
- `InstallSection.tsx`: `<WordReveal as="h2" text={t.install.heading} className="install-heading" />`, `<ScrollReveal>` around `.install-panel`.
- `SiteFooter.tsx`: `<div className="wrap-wide">`.
- `tests/unit.test.mjs`: replace retired `miniClashChip` check with:
  1. `resolveActiveChapter` + `chapterToStageTarget` tests (top-of-page hero, focal-line selection across chapters 01–04, empty fallback).
  2. `computeSpectrumBars` + `formatAudioTime` tests (symmetrical bar count, `[0.14..1]` clamping, silent vs peak energy, negative/NaN/minute formatting).
  3. Expanded `formalRuRe` (`вы`, `вам`, `вами`, `ваш*`, `выберите`, `зайдите`, `откройте`, `привяжите`, etc.) across all RU marketing copy including `story.*`.
  4. CSS sticky safety check (`overflow-x: clip` on `body`, zero `transition: all`).

- [ ] **Step 3: Run `<scratch>/verify_all_story.py` to confirm GREEN across all 5 tasks, then commit Task 5**

Run: `python "<scratch>/verify_all_story.py"`
Expected: PASS.

```bash
git add src/features/commands-filter/ui/CommandsDirectory.tsx src/widgets/changelog/ui/ChangelogSection.tsx src/widgets/install-section/ui/InstallSection.tsx src/widgets/footer/ui/SiteFooter.tsx tests/unit.test.mjs docs/superpowers/specs/2026-12-29-fluid-storytelling-metamorphosis-design.md docs/superpowers/plans/2026-12-29-fluid-storytelling-metamorphosis.md
git commit -m "feat(ui): upgrade commands/changelog/install/footer to fluid widescreen and add story/audio unit tests"
```

- [ ] **Step 4: Independent Whole-Branch Review (`pro` model), Fix Pass & Integration**

Dispatch one fresh independent `pro` reviewer over `main..HEAD`, fix all Critical/Important findings in one TDD pass, verify everything green, and present `finishing-a-development-branch` integration options (push to `origin main` for full Node 26 GitHub Actions CI verification).
