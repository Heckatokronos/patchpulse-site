# PatchPulse Fluid Widescreen & Storytelling Metamorphosis Design (Approach 1)

**Date:** 2026-12-29  
**Repository:** `patchpulse-web` (`slatejournal.xyz`, Next.js 16.5.2, React 19.3.1, TypeScript 5.9, MUI v9.6.0, FSD architecture)  
**Status:** Approved by user (including real-time Web Audio TTS playback animation) — proceeding to implementation plan

---

## 1. Intent & Why

Design feedback from real product/web designers (`nzn.co.jp`, `vonder.ai`, `fitosauna.com`, `surya-aditya.com`, `michelangelus.studiogusto.com`, `notion.com`, `chipsa.ru`) exposed two structural reasons why the current site still feels dated despite clean copy and polish:

1. **Fixed `1060px` column (`globals.css` `.wrap`):** On modern `1440px`–`2560px` gaming monitors, almost half of the viewport is empty margins. Locking the navbar, hero, cards, commands, and footer inside a `1060px` tube makes the layout feel cramped and mid-2000s.
2. **Static card stack instead of narrative metamorphosis:** Today the site places Hero + DiscordPreview on top, then 4 separate static feature boxes (`FeaturesShowcase`), then a separate static TTS block (`TtsSection`), then Commands, Changelog, and Install. Nothing transforms on scroll; the reader scrolls past disconnected widgets instead of experiencing one coherent story where every scroll movement is confirmed by motion.

At the same time, turning a fast, utilitarian Discord bot landing page into a 40 MB WebGL art installation would hurt load speed, mobile usability, Light mode, and Material You / Liquid Glass support. The target sweet spot is **Notion × Vonder.ai**: a **fluid widescreen layout** (`1440–1560px` with `clamp()` viewport gutters), **bold minimalist display typography**, and **one living sticky PatchPulse stage that physically metamorphoses across 4 storytelling chapters** (Patch Notes → Clash LFG → Live Voice TTS Studio → LoL Profile & Status) — all powered by real bot API data, real neural TTS audio, and zero heavy WebGL/JS animation dependencies.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Replace the `1060px` container lock with a **fluid widescreen grid system** (`.wrap` up to `1440px`, `.wrap-wide` up to `1560px`, `clamp()` responsive gutters, readable `~56–62ch` measure on body paragraphs).
- Scale display typography dramatically (`h1` up to `4.75rem`, chapter/section `h2` up to `3.4rem`) with tight editorial tracking and Cyrillic-safe line heights in `Onest`.
- Unify the Opening Hero, Features Showcase, and Voice TTS section into a single **Fluid Opening + 4-Chapter Storytelling Metamorphosis** (`StoryShowcase`):
  - **One living sticky stage** on desktop (`> 960px`) stays framed in the viewport and smoothly morphs across 4 narrative chapters (`01 Патчи` → `02 Clash` → `03 Голос TTS` → `04 Профиль LoL`), including physically transforming between the live `DiscordPreview` frame and the live `TtsVoiceLab` audio studio.
  - **Scroll-confirmed motion choreography** using Screenrove house motion curves (`cubic-bezier(0.23, 1, 0.32, 1)` quintic ease-out, `cubic-bezier(0.77, 0, 0.175, 1)` morph ease-in-out):
    - Top header 2px scroll-progress hairline (`scaleX`).
    - Word-by-word blur reveal (`WordReveal`) on below-the-fold chapter/section `h2` headlines (never on initial above-the-fold Hero `h1` so LCP stays instant).
    - Direction-aware blur + scale + vertical metamorphosis (`320ms`, `scale(0.982) -> 1`, `blur(4px) -> 0`) when the sticky stage shifts chapters or switches between Discord and TTS modes.
    - Subtle active-chapter vertical indicator rail (`2px` accent bar illuminating from `--pp-line` to `--pp-teal`, keeping full WCAG AA `opacity: 1` on all chapter text & interactive controls) and shifting ambient radial aura behind the sticky stage.
    - Smooth scroll reveal (`ScrollReveal`) for below-the-story widescreen sections.
- Keep **manual interaction sovereign**: clicking any tab, game pill, or stage mode switch works immediately without the scroll observer fighting the user.
- Upgrade below-the-story bands for widescreen displays:
  - `#commands` (`05`): widescreen 2-column command grid at `>= 1200px` (collapsing cleanly to 1 column below `1200px`), plus stronger search focus ring and Firefox `Escape` clear.
  - `#blog` (`06`): fluid widescreen split layout with sticky left `.changelog-intro` + giant live version readout (`clamp(2.6rem, 4.2vw, 4rem)`).
  - `#install` (`07`) & `SiteFooter`: full fluid `.wrap` / `.wrap-wide` geometry.
- Preserve every existing product capability: live `/api/live` & `/api/tts-sample`, RU/EN i18n, zero em-dashes, uniform informal RU «ты», Material Design 3 Dark/Light/custom seeds, iOS Liquid Glass, `CopySelectionGuard`, strict nonce CSP, and `OpeningSection`'s `<p className="opening-note">{liveSummary}</p>` SSR contract.

### Non-Goals
- Adding WebGL, Three.js, GSAP, Lenis, or Framer Motion (`package.json` stays at **zero new dependencies**).
- Hijacking native browser scroll physics (no wheel-event hijacking or fake virtual scrollbars).
- Removing Material You, Light mode, iOS Liquid Glass, or RU/EN switching.
- Changing backend API endpoints, bot protocol, or legal policy modal texts.

### Anti-Goals (Failure Conditions)
- Breaking `position: sticky` via ancestor `overflow: hidden` or `content-visibility: auto` on `.story-shell`.
- Delaying Hero LCP by hiding initial `<h1>` or initial `DiscordPreview` at `opacity: 0` on mount.
- Causing SSR/client hydration mismatches between desktop (`> 960px`) and mobile (`<= 960px`) layouts.
- Interrupting active `TtsVoiceLab` audio on minor micro-scrolls inside Chapter 03, or leaving ghost audio playing after navigating far away from TTS mode.
- Breaking `<p className="opening-note">{liveSummary}</p>`, strict nonce CSP, `tests/unit.test.mjs`, or `tests/review.test.cjs`.
- Failing WCAG AA `>= 4.5:1` contrast in Light/Dark/custom seeds or violating `prefers-reduced-motion` / `prefers-reduced-transparency`.

---

## 3. Hard Technical Constraints

1. **Zero new npm dependencies** (`package.json` & `package-lock.json` untouched).
2. **Strict FSD boundaries:**
   - Reusable motion primitives (`WordReveal`, `ScrollReveal`) live in `src/shared/ui/` and export via `src/shared/index.ts`.
   - The unified storytelling widget lives in `src/widgets/story-showcase/` (`StoryShowcase.tsx` + `index.ts`), consuming `DiscordPreview` (via prop/slot from `HomeInteractive` or direct composition at `views` layer to keep FSD strict — **specifically:** `HomeInteractive` at `src/views/home/ui/HomeInteractive.tsx` composes widgets across `widgets/opening`, `widgets/discord-preview`, `widgets/story-showcase` and `features/tts-playground`, so no widget imports a sibling widget directly!).
3. **Zero hydration mismatch:** Desktop sticky stage + mobile stacked stage MUST share ONE single DOM tree ordered purely via CSS `grid-template-areas` (`"hero stage" "chapters stage"` on `> 960px`; `"hero" "stage" "chapters"` on `<= 960px`), never via conditional `useMediaQuery` branch swapping of heavy subtrees.
4. **Sticky safety:** Ancestors of `.story-stage-col` (`main`, `.story-shell`) must NOT set `overflow: hidden`, `overflow: auto`, or `content-visibility: auto`. Use `overflow-x: clip` on `body` if horizontal clipping is needed.
5. **Preserved contracts:**
   - `<p className="opening-note">{liveSummary}</p>` stays verbatim in the Hero (`OpeningSection` or `StoryHero`) for `tests/review.test.cjs`.
   - Header anchor IDs `#top`, `#features`, `#tts`, `#commands`, `#blog`, `#install` all remain present and scroll cleanly (with `scroll-margin-top: 84px`).
   - Strict per-request nonce CSP without `'unsafe-inline'` in `script-src` (`src/proxy.ts`).
   - Never use `transition: all` in CSS; animate only composited properties (`transform`, `opacity`, `filter`, color tokens).

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **1. Fluid Widescreen + 4-Chapter Storytelling Metamorphosis (Notion × Vonder.ai)** | Replace `1060px` tube with fluid `1440–1560px` layout, bold minimalist typography, and one sticky PatchPulse stage that morphs across 4 narrative chapters (`news → lfg → tts → profile`), using lightweight CSS + `IntersectionObserver` motion and Screenrove easing curves. | Significant layout & choreography rework, requires careful mobile grid ordering and manual-vs-scroll conflict handling; delivers true modern storytelling & metamorphosis with 0 MB bloat and full theme/API fidelity. | **Selected by user** |
| **2. Cinematic Awwwards Showroom (WebGL + GSAP + Lenis)** | 100vw dark-only showroom with 3D WebGL shader signal field, inertial scroll hijacking, and GSAP ScrollTrigger. | Maximum spectacle, but heavy runtime dependencies, poorer mobile performance, conflicts with Material You / Light / Liquid Glass, overkill for a fast Discord bot. | Rejected |
| **3. Fluid Widescreen + Kinetic Typography (No Sticky Storytelling)** | Widen `.wrap` to `1520px`, enlarge typography, add scroll reveals while keeping separate static sections. | Fast and low-risk, fixes `1060px` width, but keeps a traditional "stacked cards" structure without narrative metamorphosis. | Rejected |

---

## 5. Detailed Design Specification

### 5.1 Fluid Widescreen Layout & Typography System (`globals.css`)

#### Containers & Gutters
- `.wrap`: `width: min(1440px, calc(100% - clamp(28px, 6vw, 96px))); margin: 0 auto;`
- `.wrap-wide`: `width: min(1560px, calc(100% - clamp(24px, 5vw, 88px))); margin: 0 auto;`
- Readable prose measure: narrative descriptions and hero copy stay capped at `max-width: 56ch` (`~520px`–`600px`) while cards, split grids, stage, and tables expand freely across widescreen displays.
- `body`: `overflow-x: clip;` (instead of `overflow-x: hidden`, which would break `position: sticky` in Chrome/Safari!).

#### Display Typography Scale (`Onest` + `IBM Plex Mono`)
- Hero `<h1>`: `font-size: clamp(2.55rem, 5.1vw, 4.65rem); font-weight: 700; line-height: 1.03; letter-spacing: -0.045em;`
- Story chapter `<h2>`: `font-size: clamp(2.05rem, 3.6vw, 3.25rem); font-weight: 700; line-height: 1.06; letter-spacing: -0.04em;`
- Below-the-story section `<h2>` (`#commands`, `#blog`, `#install`): `font-size: clamp(1.95rem, 3.4vw, 3rem); font-weight: 700; line-height: 1.06; letter-spacing: -0.038em;`
- Narrative body copy: `font-size: clamp(0.98rem, 1.15vw, 1.1rem); line-height: 1.65; color: var(--pp-ink-soft);`

#### Full-Width `SiteHeader` + Scroll Reading Progress (`SiteHeader.tsx`)
- `Toolbar` switches from `className="wrap topbar-inner"` to `className="wrap-wide topbar-inner"`, `height: 64px` on desktop (`56px` on `<= 600px`).
- Add a lightweight `ScrollProgressBar` inside `AppBar` (bottom edge, `position: absolute; left: 0; right: 0; bottom: -1px; height: 2px; pointer-events: none;` with inner fill `background: var(--pp-teal); transform-origin: left center; transform: scaleX(0);`).
- Driven by a single passive `scroll` listener using `requestAnimationFrame` that writes `barRef.current.style.transform = \`scaleX(${ratio})\`` directly to the DOM (zero React re-renders per scroll frame!). Under `prefers-reduced-motion: reduce`, it still updates accurately without extra transitions.

---

### 5.2 Unified Opening + 4-Chapter Sticky Metamorphosis Architecture

#### Visual Layout Sketch

```
Desktop (> 960px, .wrap-wide up to 1560px):
┌─────────────────────────────────────────────────────────────────────────┐
│ [Logo PatchPulse 0.8.0]   Функции Озвучка Команды Обновления   [⚙][RU][+]│
│ ━━━━━━━━━━━ 2px teal scroll progress bar ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ │
└─────────────────────────────────────────────────────────────────────────┘
┌──────────────────────────────┐  ┌───────────────────────────────────────┐
│  [● Онлайн · аптайм ...]     │  │ [01 Патчи][02 Clash][03 Голос][04 Проф]│
│                              │  │ ┌───────────────────────────────────┐ │
│  Патчи, сбор на Clash        │  │ │  ●  6 игр: [Deadlock][LoL][VAL]…  │ │
│  и озвучка прямо в           │  │ │  # patchpulse   [Патчноут][/prof…]│ │
│  твоём Discord               │  │ │                                   │ │
│                              │  │ │   LIVE MORPHING STAGE (STICKY)    │ │
│  Короткий лид (<= 56ch)...   │  │ │   • Act 0 & Ch 01 → Discord News  │ │
│  [Добавить] [Все команды]    │  │ │   • Ch 02 → Discord /clash_lfg    │ │
│  [/setup chip]               │  │ │   • Ch 03 → LIVE TTS Voice Lab    │ │
│  Серверов: 2 · ...           │  │ │   • Ch 04 → Discord /profile lol  │ │
│  ↓ Прокрути историю          │  │ └───────────────────────────────────┘ │
├──────────────────────────────┤  │   (stays pinned via position: sticky  │
│  01 / Патчи за 10 секунд     │  │    and morphs with blur+scale+aura    │
│  Патчноут за 10 секунд...    │  │    as left narrative chapters pass)   │
│  [LoL][VAL][OW2][Deadlock]…  │  └───────────────────────────────────────┘
├──────────────────────────────┤
│  02 / Сбор на Clash          │
│  Собрать пятёрку без хаоса   │
│  [● Bandle City Cup] [/clash]│
├──────────────────────────────┤
│  03 / Голос в войсе (#tts)   │
│  Говори в войсе без чата     │
│  1. Зайди в войс  2. Чистка  │
│  3. Автоязык      4. Очередь │
├──────────────────────────────┤
│  04 / Профиль и статус       │
│  Профиль LoL, статус, 0 логов│
│  [/profile] [/status] [/rot] │
└──────────────────────────────┘
─────────────────────── Full-bleed Widescreen Bands ───────────────────────
[ 05 / Справочник команд — .wrap 1440px, 2-col desktop grid + live search ]
[ 06 / Журнал обновлений — .wrap 1440px, sticky left version + <details>  ]
[ 07 / Подключение       — .wrap 1440px, wide editorial CTA + OAuth card  ]
[ Footer                 — .wrap-wide 1560px + collapsible legal <details>]

Mobile / Tablet (<= 960px, SAME DOM tree via CSS grid-template-areas):
  1. hero     (Opening H1 + CTAs + /setup + opening-note)
  2. stage    (Non-sticky live stage with [01 Патчи][02 Clash][03 Голос][04 Профиль] pills)
  3. chapters (Chapters 01..04 stacked vertically; each chapter has 1-tap button to jump & morph stage)
```

#### Desktop Pacing, Sticky Viewport Fit & Breakpoints *(Builder-check resolutions #1 & #3)*
- **Unified desktop/mobile layout breakpoint at `960px`:** Align `.story-shell`, `.chat-window`, and `.nav` mobile drawer collapse cleanly at `@media (max-width: 960px)` (eliminating the `901px–960px` hybrid gap).
- **Viewport-paced desktop chapters (`> 960px`):**
  - `.story-hero-text`: `min-height: calc(100svh - 96px); display: flex; flex-direction: column; justify-content: center;`
  - Chapters 01–04 (`.story-chapter`): `min-height: clamp(460px, 64svh, 660px); display: flex; flex-direction: column; justify-content: center;` with `padding-bottom: 12svh;` trailing runway on Chapter 04 so the sticky stage stays pinned cleanly until Chapter 04 completes before `#commands` rises.
  - On mobile (`<= 960px`), chapters use natural compact padding (`padding: 36px 0`, `min-height: auto`).
- **Laptop viewport fit (`1280×720`, `1366×768`):**
  - Inside `.story-stage-col` (`> 960px`), `.chat-window` uses flexible viewport-capped height `height: clamp(420px, calc(100svh - 220px), 560px);` (with `.chat-body { flex: 1; min-height: 0; overflow-y: auto; }`) and `TtsVoiceLab` fits comfortably inside the same vertical envelope (`max-height: calc(100svh - 160px); overflow-y: auto;` when needed), ensuring zero bottom-edge clipping of `/clash_lfg` buttons or `.chat-composer` on `720px` and `768px` height screens.
  - On ultra-short landscape viewports (`@media (max-height: 620px)`), `.story-stage-col` gracefully drops `position: sticky` to `position: relative; height: auto;` so nothing is ever trapped off-screen.

#### Active TTS Playback Lock & Real-Time Audio-Reactive Animation *(Builder-check resolution #2 + User request)*
- Extend `TtsVoiceLab` with an optional callback `onPlayStateChange?: (active: boolean) => void` (true while `"loading"` or `"playing"`, false when `"idle"`).
- In `HomeInteractive`, while `isTtsActive === true`, scroll-driven transitions inside `.story-shell` hold `stageMode = "tts"` locked so minor scrolling near Chapter 03 boundaries NEVER kills a playing voice sample mid-sentence.
- Audio stops cleanly (via `TtsVoiceLab` unmount cleanup) whenever: (a) playback finishes naturally or user clicks Stop, (b) user explicitly clicks a non-TTS pill/button in `.stage-rail` or chapter controls, or (c) the user scrolls completely past `.story-shell` into `#commands` and below (observed via a shell-visibility check).
- **Real-Time TTS Playback Animation (Web Audio API `AnalyserNode` + CSS fallback, zero npm dependencies):**
  - Because `/api/tts-sample` is same-origin, `TtsVoiceLab` attaches a lightweight Web Audio `AudioContext` + `AnalyserNode` (`fftSize = 64`, `smoothingTimeConstant = 0.78`) to the `HTMLAudioElement` inside a safe `try/catch` (falling back seamlessly to native `HTMLAudioElement` + CSS multi-phase harmonic animation if `AudioContext` is unavailable).
  - Pure helper `computeSpectrumBars(bins, barCount)` and `formatAudioTime(secs)` live in `src/features/tts-playground/model/audioVisualizer.ts`.
  - While `playState === "playing"` (and not `prefers-reduced-motion: reduce`), a rAF loop reads live frequency bins and drives 32 symmetrical equalizer bars, a breathing vocal-energy radial glow halo (`--tts-energy`), and a travelling playhead sweep directly via DOM refs in `TtsWaveformGraphic` (zero React re-renders at 60fps!).
  - Inside `TtsVoiceLab`, the active speaking voice button shows an animated 3-bar mini equalizer badge alongside a live `0:02 / 0:05` duration counter, and `.morph-frame[data-tts-playing="true"]` subtly pulses the stage ambient aura. Under `prefers-reduced-motion: reduce`, bar dancing and pulsing disable cleanly while preserving the progress bar and active state.

#### Exact Component & FSD Boundaries
- **No cross-widget imports!** Coordination stays at `src/views/home/ui/HomeInteractive.tsx`:
  - Owns `activeChapter: StoryChapterId` (`"hero" | "patches" | "clash" | "tts" | "profile"`), `stageMode: "discord" | "tts"`, `previewTab: PreviewTab`, `selectedGame: GameKey`, `morphDir: 1 | -1`, and `hasMorphed: boolean`.
  - Passes controlled props to:
    - `OpeningHero` (in `src/widgets/opening/ui/OpeningSection.tsx`, refactored to render purely the hero narrative column so `<p className="opening-note">{liveSummary}</p>` remains untouched in `OpeningSection.tsx` and `tests/unit.test.mjs` stays 100% green!).
    - `StoryChapters` (new `src/widgets/story-showcase/ui/StoryChapters.tsx`): renders the 4 editorial chapters (`id="features"`, `id="clash"`, `id="tts"`, `id="profile"`), each with its chapter kicker, `<WordReveal>` `<h2>`, concise narrative copy, and chapter-specific interactive controls:
      - **Ch 01 (`patches`, `#features`):** 6 quick game buttons (`LoL`, `VALORANT`, `OW2`, `Deadlock`, `CS2`, `Dota 2`) synced with `DiscordPreview`'s active game + `/game` muted note.
      - **Ch 02 (`clash`, `#clash`):** Live Clash cup pill (`overview.clash[0]?.cup_title ?? t.features.defaultMiniCup`) + 2 quick stage toggles (`/clash_lfg` | `/clash`).
      - **Ch 03 (`tts`, `#tts`):** Compact 2×2 (desktop) / 1-col (mobile) grid of the 4 TTS steps (`t.tts.steps`), plus a mobile-friendly «Послушать голоса ↑» / «Listen to voices ↑» jump trigger on `<= 960px`.
      - **Ch 04 (`profile`, `#profile`):** Quick stage toggles (`/profile lol` | `/status` | `/rotation`) + zero-logs note.
    - `MorphStage` (new `src/widgets/story-showcase/ui/MorphStage.tsx` receiving `discordSlot: React.ReactNode` and `ttsSlot: React.ReactNode` from `HomeInteractive` — maintaining pure FSD isolation so `story-showcase` never imports `discord-preview` or `tts-playground`!):
      - Top **Story Chapter Switcher Rail** (`.stage-rail`): 4 crisp pills (`01 Патчи`, `02 Clash`, `03 Голос`, `04 Профиль`) with active highlight; clicking a pill on desktop scrolls smoothly (or `auto` under reduced motion) to that chapter AND switches the stage immediately; on mobile (`<= 960px`) it switches the stage in place without jarring scroll jumps!
      - `.morph-frame`: Single consistent rounded frame (`border-radius: 26px`) with a chapter-reactive ambient halo (`data-chapter={activeChapter}`) and `.morph-surface` key-transitioned ONLY on `stageMode` changes (`discord` ↔ `tts`) after initial mount (`hasMorphed`), while tab switches inside `DiscordPreview` use `DiscordPreview`'s upgraded blur+slide morph!
      - **Audio safety:** Because `ttsSlot` (`TtsVoiceLab`) unmounts cleanly when `stageMode` switches back to `"discord"`, `TtsVoiceLab`'s existing cleanup `useEffect` automatically aborts & stops any playing audio — zero ghost playback!
- **Cleanup of superseded widgets:**
  - `HomePage.tsx` no longer mounts `<TtsSection />` separately below `<HomeInteractive />` because `#tts` and `TtsVoiceLab` now live inside Chapter 03 of the Story Metamorphosis!
  - Remove unused `src/widgets/features-showcase/` and `src/widgets/tts-section/` (or verify zero remaining imports across the repo) so no dead code remains. (Check `tests/unit.test.mjs` and `src/` imports before removal: `MiniClashPreview` is still used nowhere if `FeaturesShowcase` is removed — check whether `MiniClashPreview` should be removed or kept; wait: `ClashLfgProvider` and `useLfgRoles` ARE still actively used by `LfgPreviewTab` inside `DiscordPreview`! Removing unused `FeaturesShowcase`, `PatchAnatomyGraphic`, `MiniClashPreview`, and `TtsSection` keeps the bundle leaner and avoids dead code — and we also clean up unused i18n keys cleanly in `types.ts`, `ru.ts`, `en.ts` so `unit.test.mjs` has zero dead keys!)
  - **Wait — double-check `unit.test.mjs`!** `tests/unit.test.mjs` currently asserts `ruDictionary.features.miniClashChip` doesn't contain `🔊`. If we remove `MiniClashPreview` & `miniClashChip`, we update that test to reflect the new living `StoryShowcase` contracts (and keep `ClashLfgProvider` + `LfgPreviewTab` 100% live!).

#### Scroll-Sync State Machine & Conflict Rules (`useStoryScroll` pure helper + hook)
- Extract a **pure, unit-testable helper** `resolveActiveChapter(entries: readonly { id: StoryChapterId; top: number; bottom: number }[], viewportHeight: number, fallback: StoryChapterId): StoryChapterId` in `src/widgets/story-showcase/model/story.ts`:
  - Picks the chapter whose vertical center is closest to the viewport's focal line (`viewportHeight * 0.42`) among chapters intersecting `[0, viewportHeight]`; when scrolled near the very top (`scrollY < 140` or `hero` occupies the upper focal band), resolves to `"hero"`.
- **Desktop-only scroll-driven morphing (`window.innerWidth > 960`):**
  - On mobile (`<= 960px`), the stage is NOT sticky beside the chapters, so scrolling past chapters below MUST NOT silently mutate the stage off-screen; instead, users switch modes via the 4 pills on top of the stage or via each chapter's 1-tap action button.
  - On desktop (`> 960px`), scrolling across chapters fires `onChapterEnter(nextChapter)` ONLY when `nextChapter !== prevChapterRef.current`:
    - `"hero"` → `stageMode = "discord"`, `previewTab = "news"`
    - `"patches"` → `stageMode = "discord"`, `previewTab = "news"`
    - `"clash"` → `stageMode = "discord"`, `previewTab = "lfg"`
    - `"tts"` → `stageMode = "tts"`
    - `"profile"` → `stageMode = "discord"`, `previewTab = "profile"`
  - **User manual click lock:** If the user clicks `/status`, `/rotation`, `/clash`, or switches a game while staying inside the current chapter, `prevChapterRef.current` has not changed, so scroll micro-jitter never overrides their click!
  - **Programmatic scroll lock:** When the user clicks a chapter pill in `.stage-rail` or a header link (`#tts`, `#features`), set a `650ms` programmatic-scroll lock (or `0ms` under `prefers-reduced-motion`) so intermediate chapters passed during smooth scroll do not flicker the stage!

---

### 5.3 Motion Choreography Spec (Screenrove-Grounded, CSS-First)

| Surface | Trigger | Properties & Curve | Reduced Motion |
|---|---|---|---|
| **Header scroll bar** | Page scroll (passive rAF) | `transform: scaleX(p)`, instant 1:1 tracking, `height: 2px`, `--pp-teal` | Still updates 1:1 statically |
| **Stage metamorphosis** (`discord` ↔ `tts`) | Chapter / mode change (after mount) | `opacity: 0 -> 1`, `transform: translateY(±10px) scale(0.982) -> none`, `filter: blur(4px) -> blur(0px)`, `320ms cubic-bezier(0.23, 1, 0.32, 1)` | Instant swap (0ms, no blur/translate) |
| **Discord tab / game swap** (`.pp-tab-stage`) | Tab/game switch (after mount) | Upgrade existing `.pp-tab-stage` to `opacity: 0 -> 1`, `translateX(±12px) -> 0`, `filter: blur(3px) -> blur(0)`, `260ms cubic-bezier(0.23, 1, 0.32, 1)` | Instant swap |
| **Chapter & Section Headings** (`WordReveal`) | Enters viewport (`threshold: 0.25`, once) | Per-word `opacity: 0 -> 1`, `translateY(10px -> 0)`, `filter: blur(6px) -> blur(0)`, `520ms cubic-bezier(0.23, 1, 0.32, 1)`, stagger `min(42ms, 380ms / max(1, n-1))` (whole heading resolves in `<= 900ms`). `.sr-only` full sentence + `aria-hidden="true"` word spans. | Rendered immediately in place (`opacity: 1`, `blur(0)`) |
| **Section content reveal** (`ScrollReveal`) | Enters viewport (`threshold: 0.15`, once) | `opacity: 0 -> 1`, `translateY(18px -> 0)`, `420ms cubic-bezier(0.23, 1, 0.32, 1)` | Rendered immediately in place |
| **Story narrative focus cue** *(Builder-check resolution #4)* | Active desktop chapter (`> 960px`) | Full WCAG AA `opacity: 1` preserved on all chapter text & interactive controls; `2px` left vertical indicator rail transitions from `var(--pp-line)` to `var(--pp-teal)` (`260ms ease`) alongside active `.stage-rail` pill highlight | Instant border color swap |
| **Stage ambient halo** | Active chapter change | Radial gradient behind `.morph-frame`, `transition: opacity 420ms ease, background 420ms ease` (disabled in `prefers-reduced-transparency`) | Static subtle halo |

**LCP Guarantee:** Hero `<h1>`, Hero copy, CTAs, and initial `DiscordPreview` mount at `opacity: 1`, `transform: none`, `filter: none` with zero entrance delay.

---

### 5.4 Below-the-Story Widescreen Upgrades

1. **Commands Handbook (`#commands`, `05 / Справочник команд` / `05 / Command directory`):**
   - Uses `.wrap` (`1440px` fluid).
   - *(Builder-check resolution #5)* At `>= 1100px`, `.cmd-grid` inside `.cmd-table` renders a balanced **2-column editorial grid** (`grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px 28px;`) where each `.cmd-row` uses the crisp **2-line layout** (`grid-template-columns: 1fr auto;`, Row 1 = `.cmd-name-wrap` on left + role `<Chip>` on right; Row 2 = `.cmd-desc` spanning `1 / -1` across the full ~`530–680px` cell width so long descriptions like `/profile` wrap cleanly in 2–3 lines instead of narrow columns). When `visible.length === 1`, the single matching command spans full width cleanly. Below `1100px`, `.cmd-grid` collapses to 1 column.
   - Polish folded in from prior review: `.cmd-search-input` gains a crisp `2px solid var(--pp-teal)` `:focus-visible` outline (`outline-offset: 2px`), `padding: 0 38px 0 36px`, and `onKeyDown` clearing on `Escape` (consistent in Firefox) while returning focus cleanly.
2. **Split Changelog (`#blog`, `06 / Журнал обновлений` / `06 / Changelog`):**
   - Uses `.wrap` (`1440px` fluid), `grid-template-columns: minmax(0, 0.56fr) minmax(0, 1.44fr); gap: clamp(32px, 5vw, 76px);`.
   - `.changelog-intro` becomes `position: sticky; top: 96px;` on `> 900px` with larger monospace live version readout (`clamp(2.6rem, 4.2vw, 4rem)`), while the right column scrolls through `.latest-note` and `<details>` `.archive-accordion` (aligning `.archive-panel` `padding-left: 132px` accurately with `.archive-title-wrap`!).
   - Important: remove `content-visibility: auto` from `section#blog` (or apply only on non-sticky bands) so `.changelog-intro`'s `position: sticky` works reliably in every browser!
3. **Install Section (`#install`, `07 / Подключение` / `07 / Setup`) & `SiteFooter`:**
   - Install uses `.wrap` (`1440px`) with enlarged display heading (`clamp(1.85rem, 3vw, 2.65rem)`) and balanced `1.1fr 0.9fr` split.
   - Footer uses `.wrap-wide` (`1560px`) and keeps `<details className="legal-details">`.

---

### 5.5 Copy & i18n Schema Updates (`types.ts`, `ru.ts`, `en.ts`)

- Keep the approved human-voice copy from the editorial pass (zero em-dashes `—`, uniform informal RU «ты» outside legal modals, `/profile lol` prominence), and add/adjust minimal keys for the 4-chapter story flow:
  - `opening.scrollCue`: RU `"Прокрути историю вниз ↓"` · EN `"Scroll through the story ↓"`
  - `story`: structured 4-chapter copy + stage switcher labels:
    - `stageAria`: RU `"Интерактивная сцена PatchPulse"` · EN `"Interactive PatchPulse stage"`
    - `railLabels`: `{ patches, clash, tts, profile }` — RU `["01 Патчи", "02 Clash", "03 Голос", "04 Профиль"]`, EN `["01 Patches", "02 Clash", "03 Voice", "04 Profile"]`
    - `jumpToStage`: RU `"Показать на сцене ↑"` · EN `"Show on stage ↑"`
    - `chapters`:
      - `patches`: `kicker` (`01 / Патчи за 10 секунд` / `01 / 10-second patch notes`), `heading`, `copy`, `muted`
      - `clash`: `kicker` (`02 / Сбор на Clash` / `02 / Clash squad`), `heading`, `copy`, `lfgBtn` (`/clash_lfg`), `scheduleBtn` (`/clash`), `defaultCup`
      - `tts`: `kicker` (`03 / Голос в войсе` / `03 / Voice TTS`), `heading`, `copy` (plus reuses `tts.steps` and `tts.*` audio controls)
      - `profile`: `kicker` (`04 / Профиль и статус` / `04 / Profile & status`), `heading`, `copy`, `profileBtn` (`/profile lol`), `statusBtn` (`/status`), `rotationBtn` (`/rotation`)
  - Renumber below-the-story kickers cleanly:
    - `commands.kicker`: RU `"05 / Справочник команд"` · EN `"05 / Command directory"`
    - `changelog.kicker`: RU `"06 / Журнал обновлений"` · EN `"06 / Changelog"`
    - `install.kicker`: RU `"07 / Подключение"` · EN `"07 / Setup"`
  - Remove dead `features.*` keys that belonged exclusively to the retired static 4-card `FeaturesShowcase` / `PatchAnatomyGraphic` / `MiniClashPreview`, keeping `ru.ts` and `en.ts` 100% lean with zero unused keys.

---

## 6. Left to the Builder

- Exact ambient halo radial-gradient radii/opacities across Dark, Light, custom Material You seeds, and Liquid Glass (maintaining WCAG AA `>= 4.5:1` on all text over `.story-shell` and `.morph-frame`).
- Exact responsive spacing/padding tokens across breakpoints (`> 1200px`, `<= 1200px`, `<= 960px`, `<= 600px`, `<= 420px`) ensuring zero horizontal overflow at `320px`, `390px`, `768px`, `1280px`, `1440px`, `1920px`, and `2560px`.
- Exact implementation of `resolveActiveChapter` edge cases (empty array, very short viewports, programmatic scroll lock duration) and its unit tests in `tests/unit.test.mjs`.
- Exact CSS details for Liquid Glass `.morph-frame`, `.stage-rail`, and `prefers-reduced-transparency` fallbacks.
