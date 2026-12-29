# PatchPulse Editorial Copy Overhaul & Signal-Inspired UX Upgrade Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite PatchPulse's RU/EN marketing copy into one direct gamer-to-gamer voice (zero em-dashes, uniform RU «ты», `/profile lol` prominence), and add Signal-inspired editorial typography, numbered section eyebrows, live command search on a contrasted handbook band, split changelog with `<details>` archive, collapsible footer legal block, Light-mode WCAG AA teal contrast fix, and tracked `banner-discord.png`.

**Architecture:** All UI, copy, theme token, and pure filter changes stay inside `patchpulse-web`'s existing FSD layers (`shared` → `features` → `widgets` → `views` → `app`) with zero new npm dependencies. Interactive state remains minimal (live command search string in `CommandsDirectory`, `onOpenProfile` tab/scroll handoff in `HomeInteractive`, native browser `<details>` for changelog archive & footer legal).

**Tech Stack:** Next.js 16.5.2, React 19.3.1, TypeScript 5.9, MUI v9.6.0, CSS Custom Properties (Material Design 3 + iOS Liquid Glass), Python 3.15 for local static verification, Node 26 GitHub Actions CI (`tsc --noEmit`, `next build`, `test:unit`, `test:review`).

**Spec:** `docs/superpowers/specs/2026-12-28-editorial-copy-and-signal-ux-design.md`

## Global Constraints

- Zero new npm dependencies (`package.json` and `package-lock.json` remain untouched).
- Preserve strict per-request nonce CSP without `'unsafe-inline'` in `script-src` (`src/proxy.ts`, `tests/review.test.cjs`).
- Preserve exact `<p class="opening-note">{liveSummary}</p>` SSR contract (`tests/review.test.cjs`).
- Guarantee WCAG AA `>= 4.5:1` contrast for Light-mode `--pp-teal` against `--pp-panel`, `--pp-surface-low`, `--pp-canvas`, and `#ffffff` (`onPrimary`) across all Material You seeds (`material-you.ts`, `globals.css`, `tests/unit.test.mjs`).
- Consistent informal «ты» across all RU UI copy (including `preview.*`, excluding formal legal modals `termsParagraphs`/`privacyParagraphs`); zero em-dashes (`—`) in RU/EN marketing copy.
- Every new surface works across Material Dark, Material Light, custom Material You seeds, iOS Liquid Glass Dark/Light, `@media (prefers-reduced-transparency: reduce)`, and `@media (prefers-reduced-motion: reduce)`.
- Respect FSD layer boundaries (`shared` never imports upward; cross-widget coordination lives in `HomeInteractive.tsx`).
- Keep temporary verification scripts in conversation scratch, never committed to git.

## Review Focus

1. **Light-mode `--pp-teal` contrast failing on `panel` or `surfaceLow` for extreme seeds (`#ffff00`, `#00ff00`, `#f0f0f0`)** → fails WCAG AA for `.section-kicker`, `.latest-tag`, and `.install-num`. Pinned in Task 1 & Task 4 (`tests/unit.test.mjs` asserts `contrastRatio >= 4.5` on `panel`, `surfaceLow`, and `onPrimary`).
2. **Search `<input type="search">` flicker or `CopySelectionGuard` interference** → typing triggers `.pp-tab-stage` slide animation on every keystroke or blocks paste/select. Pinned in Task 3 (`hasSwitched` triggers only on category tab changes, not query keystrokes; `<input>` is allowed by `CopySelectionGuard`).
3. **Double disclosure triangle (`▶` + `+`) on `<details><summary>` in Safari/WebKit** → broken accordion icon rendering. Pinned in Task 1 CSS (`list-style: none` + `summary::-webkit-details-marker { display: none }`).
4. **RU «вы»/«ты» drift or stray em-dash (`—`) in marketing strings** → fails copy consistency & Detect Site AI check. Pinned in Task 2 & Task 4 (`tests/unit.test.mjs` zero-em-dash + informal RU assertions).
5. **Liquid Glass mode bleeding opaque `--pp-surface-low` over ambient glass backdrop on `.band-handbook`** → breaks Liquid Glass surface coherence. Pinned in Task 1 CSS (`html[data-surface="liquid"] .band-handbook` styling + `prefers-reduced-transparency` fallback).

---

### File Map

| File | Action | Responsibility |
|---|---|---|
| `src/shared/lib/theme/material-you.ts` | Modify | Compute Light-mode `primary` (`--pp-teal`) via `ensureContrastHsl(..., panel, 4.7, "darker")` so it passes WCAG AA on `panel`, `surfaceLow`, `canvas`, and `#ffffff` |
| `src/shared/ui/Icons.tsx` | Modify | Add `SearchIcon` and `PlusIcon` (`viewBox="0 0 20 20"`, `strokeWidth="1.5"`) |
| `src/shared/index.ts` | Modify | Re-export `SearchIcon` and `PlusIcon` |
| `src/app/globals.css` | Modify | Update Light SSR teal (`#0d756d` / hover `#095c55`), add `.section-kicker`, editorial 2-col `.band-head` + larger `h2`, `.band-handbook`, `.cmd-controls`/search/empty styles, `.changelog-layout` + `<details>` accordion, `.profile-jump-btn`, `.legal-details`, Liquid Glass & reduced-motion overrides |
| `public/assets/banner-discord.png` | Add (already generated) | Track verified `1200×420` Discord profile banner PNG in repo |
| `src/shared/lib/i18n/types.ts` | Modify | Add typed keys for section kickers, `features.openProfilePreview`, command search UI, `changelog.versionCaption`, `footer.legalToggle` |
| `src/shared/lib/i18n/locales/ru.ts` | Modify | Full human-voice RU rewrite (uniform «ты» incl. `preview.*`, zero em-dashes, updated `meta.description`) |
| `src/shared/lib/i18n/locales/en.ts` | Modify | Full human-voice EN rewrite (zero em-dashes, updated `meta.description`, 1:1 key parity with `ru.ts`) |
| `src/features/commands-filter/model/commands.ts` | Modify | Export pure `filterCommands(commands, category, query, descriptions)` helper |
| `src/features/commands-filter/ui/CommandsDirectory.tsx` | Modify | Add `03` kicker, editorial `.band-head`, `.cmd-controls` (tabs + live search input with `SearchIcon`/`CloseIcon`), `filterCommands`, empty state |
| `src/widgets/commands-section/ui/CommandsSection.tsx` | Modify | Add `band-handbook` class to `#commands` section |
| `src/views/home/ui/HomeInteractive.tsx` | Modify | Add `handleOpenProfile` callback switching `previewTab` to `"profile"` and scrolling to `previewRef` |
| `src/widgets/features-showcase/ui/FeaturesShowcase.tsx` | Modify | Add `01` kicker, editorial `.band-head`, and `onOpenProfile` jump button in the second utility row |
| `src/widgets/tts-section/ui/TtsSection.tsx` | Modify | Add `02` kicker and editorial `.band-head` |
| `src/widgets/changelog/ui/ChangelogSection.tsx` | Modify | Split 2-column `.changelog-layout` (left intro + live `overview.bot.version`; right `.latest-note` + native `<details>` archive accordion using `PlusIcon`) |
| `src/widgets/install-section/ui/InstallSection.tsx` | Modify | Add `05` kicker inside `.install-panel` above `.install-heading` |
| `src/widgets/footer/ui/SiteFooter.tsx` | Modify | Wrap legal trademark `<p>` elements inside `<details className="legal-details">` |
| `tests/unit.test.mjs` | Modify | Add Light-mode `primary` vs `panel`/`surfaceLow` contrast assertions, `filterCommands` unit tests, zero-em-dash & RU informal-tone check, and `banner-discord.png` `1200×420` check |

---

### Task 1: Light-Mode WCAG AA Token Fix, `SearchIcon` + `PlusIcon`, Editorial CSS & `banner-discord.png`

**Files:**
- Modify: `src/shared/lib/theme/material-you.ts`
- Modify: `src/shared/ui/Icons.tsx`
- Modify: `src/shared/index.ts`
- Modify: `src/app/globals.css`
- Track: `public/assets/banner-discord.png`

**Interfaces:**
- Consumes: Existing `--pp-*` CSS tokens and `ensureContrastHsl` in `material-you.ts`.
- Produces:
  - Light-mode `primary` (`--pp-teal`) guaranteed `>= 4.5:1` against `panel`, `surfaceLow`, `canvas`, and `#ffffff`; SSR Light default `#0d756d` (hover `#095c55`).
  - `SearchIcon` and `PlusIcon` (`IconProps`) exported from `@/shared`.
  - CSS classes: `.section-kicker`, `.band-head` (2-col editorial desktop grid), `.band-handbook`, `.cmd-controls`, `.cmd-search-wrap`, `.cmd-search-input`, `.cmd-search-clear`, `.cmd-empty`, `.changelog-layout`, `.changelog-intro`, `.changelog-version`, `.changelog-version-meta`, `.archive-accordion`, `.archive-summary`, `.archive-plus`, `.archive-panel`, `.profile-jump-btn`, `.legal-details`.

- [ ] **Step 1: Write local RED verification script `<scratch>/verify_task1.py` checking contrast math, new icons, new CSS classes, WebKit summary marker hiding, Liquid Glass `.band-handbook` rule, and `banner-discord.png` dimensions; run to verify FAIL**

Run: `python "<scratch>/verify_task1.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Update `src/shared/lib/theme/material-you.ts` Light-mode `primary` contrast target**

Compute Light `primary` via `ensureContrastHsl(hue, primarySat, 0.28, panel, 4.7, "darker")` and `ctaHover` via `ensureContrastHsl(hue, primarySat, 0.22, panel, 5.8, "darker")`. Since `panel` (`L ≈ 0.928`) is darker than `surfaceLow`, `canvas`, and `#ffffff`, passing `>= 4.7:1` against `panel` guarantees `>= 4.9:1` on `surfaceLow`, `>= 5.1:1` on `canvas`, and `>= 5.3:1` against `#ffffff` button text across every seed.

- [ ] **Step 3: Add `SearchIcon` and `PlusIcon` to `src/shared/ui/Icons.tsx` and re-export from `src/shared/index.ts`**

Both use `viewBox="0 0 20 20"`, `strokeWidth="1.5"`, `strokeLinecap="round"`, `strokeLinejoin="round"`, `aria-hidden="true"`.

- [ ] **Step 4: Update `src/app/globals.css` with Light SSR `#0d756d` and editorial/handbook/search/accordion/footer classes**

- Update `html[data-theme="system"]` `@media (prefers-color-scheme: light)` `--pp-teal: #0d756d`, `--pp-cta-bg: #0d756d`, `--pp-cta-hover: #095c55`.
- Add `.section-kicker`, upgrade `.band-head` to a 2-column desktop editorial grid (`minmax(0, 1.15fr) minmax(0, 0.85fr)`, collapsing cleanly to `1fr` at `<= 900px`) with bolder `h2` (`clamp(1.85rem, 3.3vw, 2.55rem)`, `line-height: 1.08`, `letter-spacing: -0.035em`).
- Add `.band-handbook` elevated surface styling (with Liquid Glass glass-card adaptation and `prefers-reduced-transparency` fallback), `.cmd-controls` + `.cmd-search-wrap`/`.cmd-search-input`/`.cmd-search-clear`/`.cmd-empty`, `.changelog-layout` + `<details>` `.archive-accordion`/`.archive-summary` (hiding `::-webkit-details-marker` and `list-style: none`), `.profile-jump-btn`, `.legal-details`, and `@media (prefers-reduced-motion: reduce)` support for `.archive-plus` rotation.

- [ ] **Step 5: Run `<scratch>/verify_task1.py` to confirm GREEN, then commit Task 1**

Run: `python "<scratch>/verify_task1.py"`
Expected: PASS.

```bash
git add src/shared/lib/theme/material-you.ts src/shared/ui/Icons.tsx src/shared/index.ts src/app/globals.css public/assets/banner-discord.png
git commit -m "feat(theme): strengthen light teal contrast, add search/plus icons, editorial CSS, and Discord banner PNG"
```

---

### Task 2: Full Human-Voice RU & EN Copy Rewrite (`types.ts`, `ru.ts`, `en.ts`)

**Files:**
- Modify: `src/shared/lib/i18n/types.ts`
- Modify: `src/shared/lib/i18n/locales/ru.ts`
- Modify: `src/shared/lib/i18n/locales/en.ts`

**Interfaces:**
- Consumes: Approved copy from Spec Section 5.1.
- Produces: Complete typed `Dictionary` with new keys:
  - `features.kicker`, `features.openProfilePreview`
  - `tts.kicker`
  - `commands.kicker`, `commands.searchPlaceholder`, `commands.searchAria`, `commands.searchEmpty`, `commands.searchClearAria`
  - `changelog.kicker`, `changelog.versionCaption`
  - `install.kicker`
  - `footer.legalToggle`
  - Zero em-dashes (`—`) across RU/EN marketing copy and zero formal «вы» imperatives outside legal modals in `ru.ts`.

- [ ] **Step 1: Write local RED verification script `<scratch>/verify_task2.py` checking all new keys in `types.ts`/`ru.ts`/`en.ts`, zero em-dashes in marketing copy, and zero formal RU «вы» patterns (`нажмите`, `подключите`, `попробуйте`, `используйте`, `вашем`, `ваши`, `вы пишете`) outside `termsParagraphs`/`privacyParagraphs`; run to verify FAIL**

Run: `python "<scratch>/verify_task2.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Update `src/shared/lib/i18n/types.ts` with all new typed keys**

Add the exact 11 keys listed in the Interfaces block.

- [ ] **Step 3: Rewrite marketing copy in `src/shared/lib/i18n/locales/ru.ts` and `src/shared/lib/i18n/locales/en.ts` per Spec Section 5.1**

Update `meta.description`, `opening`, `preview` (the 6 RU «ты» imperatives), `features`, `tts`, `commands`, `changelog` (section intro + new keys; keep historical archive facts accurate and em-dash-free), `install`, and `footer.legalToggle` in both locales while keeping `termsParagraphs` and `privacyParagraphs` untouched.

- [ ] **Step 4: Run `<scratch>/verify_task2.py` to confirm GREEN, then commit Task 2**

Run: `python "<scratch>/verify_task2.py"`
Expected: PASS.

```bash
git add src/shared/lib/i18n/types.ts src/shared/lib/i18n/locales/ru.ts src/shared/lib/i18n/locales/en.ts
git commit -m "copy(i18n): rewrite RU and EN site copy in direct player voice with uniform informal RU tone"
```

---

### Task 3: Features `/profile` Jump, Section Eyebrows & Live Command Search Handbook

**Files:**
- Modify: `src/features/commands-filter/model/commands.ts`
- Modify: `src/features/commands-filter/ui/CommandsDirectory.tsx`
- Modify: `src/widgets/commands-section/ui/CommandsSection.tsx`
- Modify: `src/views/home/ui/HomeInteractive.tsx`
- Modify: `src/widgets/features-showcase/ui/FeaturesShowcase.tsx`
- Modify: `src/widgets/tts-section/ui/TtsSection.tsx`

**Interfaces:**
- Consumes: `SearchIcon`, `CloseIcon` from `@/shared`; new i18n keys (`features.kicker`, `features.openProfilePreview`, `tts.kicker`, `commands.kicker`, `commands.search*`); CSS classes from Task 1.
- Produces:
  - `filterCommands(commands: readonly BotCommand[], category: CommandCategory, query: string, descriptions: Record<string, string>): BotCommand[]` exported from `src/features/commands-filter/model/commands.ts`.
  - `FeaturesShowcase({ onOpenFullLfg, onOpenProfile })` with `01` kicker and one-click `/profile` preview jump button.
  - `HomeInteractive()` wiring both `handleOpenFullLfg` and `handleOpenProfile`.
  - `TtsSection()` with `02` kicker and editorial `.band-head`.
  - `CommandsSection()` with `className="band band-handbook"` and `CommandsDirectory()` with `03` kicker, live `<input type="search">`, clear button, `filterCommands`, empty state, and flicker-free `hasSwitched` category animation.

- [ ] **Step 1: Write local RED verification script `<scratch>/verify_task3.py` asserting `filterCommands` export, `onOpenProfile` wiring in `HomeInteractive` + `FeaturesShowcase`, `01`/`02`/`03` kickers, `band-handbook`, and live search + clear + empty state in `CommandsDirectory`; run to verify FAIL**

Run: `python "<scratch>/verify_task3.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Add `filterCommands` to `src/features/commands-filter/model/commands.ts`**

Pure function filtering by `category === "all" || c.cat === category` and case-insensitive substring match against `c.name` or `(descriptions[c.name] ?? "")` when `query.trim().length > 0`.

- [ ] **Step 3: Update `HomeInteractive.tsx`, `FeaturesShowcase.tsx`, and `TtsSection.tsx`**

- In `HomeInteractive.tsx`, extract a tiny helper `jumpToPreviewTab(nextTab: PreviewTab)` used by both `handleOpenFullLfg` (`"lfg"`) and `handleOpenProfile` (`"profile"`), passing `onOpenProfile={handleOpenProfile}` to `FeaturesShowcase`.
- In `FeaturesShowcase.tsx`, render `<div className="section-kicker">{t.features.kicker}</div>` inside editorial `.band-head`, and add a `<Button size="small" variant="text" className="profile-jump-btn pp-pressable" onClick={jumpToProfile}>` inside the second `.utility-row`.
- In `TtsSection.tsx`, render `<div className="section-kicker">{t.tts.kicker}</div>` inside editorial `.band-head`.

- [ ] **Step 4: Update `CommandsSection.tsx` and `CommandsDirectory.tsx`**

- Add `band-handbook` to `CommandsSection.tsx`.
- In `CommandsDirectory.tsx`, render `.band-head` with `.section-kicker` + `<h2>` + `<p>`, followed by `.cmd-controls` containing category `<Tabs>` and `.cmd-search-wrap` (`SearchIcon`, `<input type="search" className="cmd-search-input" ... />`, and conditional clear `<button>` with `CloseIcon`). Use `filterCommands(BOT_COMMANDS, cat, query, t.commands.descriptions)` in `useMemo`, keep `key={cat}` + `hasSwitched` so search keystrokes never trigger `.pp-tab-stage` slide flicker, and render `.cmd-empty` (`role="status"`) when `visible.length === 0`.

- [ ] **Step 5: Run `<scratch>/verify_task3.py` to confirm GREEN, then commit Task 3**

Run: `python "<scratch>/verify_task3.py"`
Expected: PASS.

```bash
git add src/features/commands-filter/model/commands.ts src/features/commands-filter/ui/CommandsDirectory.tsx src/widgets/commands-section/ui/CommandsSection.tsx src/views/home/ui/HomeInteractive.tsx src/widgets/features-showcase/ui/FeaturesShowcase.tsx src/widgets/tts-section/ui/TtsSection.tsx
git commit -m "feat(ui): add command search handbook, numbered section headers, and /profile preview jump"
```

---

### Task 4: Split Changelog Accordion, Install Eyebrow, Collapsible Footer Legal & Unit Tests

**Files:**
- Modify: `src/widgets/changelog/ui/ChangelogSection.tsx`
- Modify: `src/widgets/install-section/ui/InstallSection.tsx`
- Modify: `src/widgets/footer/ui/SiteFooter.tsx`
- Modify: `tests/unit.test.mjs`

**Interfaces:**
- Consumes: `PlusIcon` from `@/shared`; `changelog.kicker`, `changelog.versionCaption`, `install.kicker`, `footer.legalToggle`; `filterCommands` from `src/features/commands-filter/model/commands.ts`; CSS classes `.changelog-layout`, `.archive-accordion`, `.legal-details`.
- Produces:
  - 2-column `ChangelogSection` with live `overview.bot.version` display on left and `.latest-note` + native `<details className="archive-accordion">` archive on right.
  - `InstallSection` with `05` kicker inside `.install-panel`.
  - `SiteFooter` with collapsible `<details className="legal-details">`.
  - Expanded `tests/unit.test.mjs` covering Light-mode `primary` vs `panel`/`surfaceLow` contrast, `filterCommands`, zero em-dashes + RU informal-tone guard, and `banner-discord.png` `1200×420`.

- [ ] **Step 1: Write local RED verification script `<scratch>/verify_task4.py` asserting split `.changelog-layout` + `<details className="archive-accordion">` + `PlusIcon`, `install.kicker` in `InstallSection`, `<details className="legal-details">` in `SiteFooter`, and all 4 new checks in `tests/unit.test.mjs`; run to verify FAIL**

Run: `python "<scratch>/verify_task4.py"`
Expected: FAIL on baseline.

- [ ] **Step 2: Update `ChangelogSection.tsx`, `InstallSection.tsx`, and `SiteFooter.tsx`**

- `ChangelogSection.tsx`: render `.changelog-layout` with `.changelog-intro` (kicker `04`, `<h2>`, `<p>`, live `.changelog-version` showing `overview.bot.version`, and `.changelog-version-meta` showing `${latest?.date ?? ""} · ${t.changelog.versionCaption}` cleanly), and `.changelog-feed` containing `.latest-note` + `.archive-list` of `<details className="archive-accordion">` items with `<summary className="archive-summary">` (`archive-date`, `archive-title`, `archive-tag`, `<span className="archive-plus" aria-hidden="true"><PlusIcon size={15} /></span>`) and `<div className="archive-panel">`.
- `InstallSection.tsx`: add `<div className="section-kicker">{t.install.kicker}</div>` inside `.install-panel` above `<h2 className="install-heading">`.
- `SiteFooter.tsx`: use `useLocale()` (`t.footer.legalToggle`) and wrap the two trademark `<p>` paragraphs inside `<details className="legal-details"><summary>{t.footer.legalToggle}</summary><div className="legal">...</div></details>`.

- [ ] **Step 3: Expand `tests/unit.test.mjs` with the 4 new test assertions**

1. Add `contrastRatio(light.primary, light.panel) >= 4.5` and `contrastRatio(light.primary, light.surfaceLow) >= 4.5` inside the existing Material You contrast test.
2. Add `filterCommands` unit test importing `../src/features/commands-filter/model/commands.ts` (testing `"all"` vs category, case-insensitive Latin/Cyrillic query on command name and description, whitespace trimming, and empty results).
3. Add RU/EN marketing copy test asserting zero em-dashes (`—`) across `meta`, `opening`, `preview`, `features`, `tts`, `commands`, `changelog`, `install`, `footer.legalToggle` and zero formal «вы» forms (`нажмите`, `подключите`, `попробуйте`, `используйте`, `вашем`, `ваши`, `вы пишете`) in RU marketing sections.
4. Add `["banner-discord.png", 1200, 420]` to the PNG dimension contract loop.

- [ ] **Step 4: Run full local verification suite (`verify_task1..4.py` + cross-file import/CSS/i18n audit) to confirm GREEN, then commit Task 4**

Run: `python "<scratch>/verify_all_editorial.py"`
Expected: PASS across all 4 tasks.

```bash
git add src/widgets/changelog/ui/ChangelogSection.tsx src/widgets/install-section/ui/InstallSection.tsx src/widgets/footer/ui/SiteFooter.tsx tests/unit.test.mjs docs/superpowers/specs/2026-12-28-editorial-copy-and-signal-ux-design.md docs/superpowers/plans/2026-12-28-editorial-copy-and-signal-ux.md
git commit -m "feat(ui): add split changelog accordion, collapsible footer legal, and editorial contract tests"
```

- [ ] **Step 5: Independent Whole-Branch Review & Push for GitHub Actions CI Verification**

Dispatch a fresh independent reviewer (`pro` model) over `main..HEAD`, fix any Critical/Important findings in one TDD pass, integrate into `main`, push to `origin main`, and confirm GitHub Actions (`test` + `build-and-push`) finishes green.
