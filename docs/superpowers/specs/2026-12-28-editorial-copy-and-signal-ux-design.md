# PatchPulse Editorial Copy Overhaul & Signal-Inspired UX Upgrade (Approach 1)

**Date:** 2026-12-28  
**Repository:** `patchpulse-web` (`slatejournal.xyz`, Next.js 16.5.2, React 19.3.1, MUI v9.6.0, FSD architecture)  
**Status:** Approved by user — moving to implementation plan

---

## 1. Intent & Why

User feedback highlighted two clear truths about the current landing page:
1. **Copy & storytelling sound prompt-generated:** The existing copy reads like a feature spec dump ("Discord bot for X, Y, Z. Sends cards for 6 games, organizes teams, reads messages..."), mixes formal «вы» and informal «ты» in Russian across sections, and buries flagship features like live `/profile lol` cards inside an unlabeled preview tab.
2. **Visual pacing can learn from `PatchPulse_Signal.html` without sacrificing real product value:** The external HTML proposal (`PatchPulse_Signal.html`) brings genuinely stronger editorial section pacing (numbered eyebrows, bolder `h2` display contrast, command search input, collapsible `<details>` changelog archive, compact collapsible footer legal block), while its downsides (an abstract 3D dot torus taking 54% of the Hero, purple palette breaking PatchPulse teal identity, fake browser `speechSynthesis`, dropped `/profile`/`/status`/RU-EN/Material You/Liquid Glass) must NOT be adopted.

This upgrade combines a **complete human-voice copy rewrite (RU + EN)** with the **best structural UX upgrades from `PatchPulse_Signal.html`**, staying 100% native to PatchPulse's live bot API, Material Design 3 dynamic themes, iOS Liquid Glass, and `Onest` + `IBM Plex Mono` typography.

---

## 2. Goals, Non-Goals & Anti-Goals

### Goals
- Rewrite all marketing copy in `ru.ts` and `en.ts` in one consistent, direct, player-to-player voice (informal «ты» throughout RU; crisp second-person in EN), framing each capability as a concrete gaming moment instead of a feature bullet list.
- Zero em-dashes (`—`) in all UI marketing copy (maintaining clean human punctuation and high Detect Site AI scores).
- Elevate `/profile lol` (with DPM.lol / League of Graphs links) into the Features narrative with a one-click `Preview /profile ↑` action that scrolls to and activates the `/profile` tab in `DiscordPreview`.
- Adopt the 5 highest-value editorial/UX patterns from `PatchPulse_Signal.html`:
  1. Numbered monospace section eyebrows (`01 / ...` through `05 / ...`) + bolder editorial `h2` display scale + desktop two-column section headers.
  2. Live keyword search `<input type="search">` inside `CommandsDirectory` alongside existing category filter tabs, with an empty-state readout when no command matches.
  3. Elevated contrasted band styling for the Commands directory (`section.band.band-handbook`) that visually punctuates the page while staying 100% compatible with Dark, Light, custom Material You seeds, and Liquid Glass.
  4. Split two-column `ChangelogSection` with a large live monospace version display (`overview.bot.version`) on the left and a collapsible native `<details>` accordion for archive releases on the right (latest release stays expanded at the top).
  5. Compact collapsible `<details>` legal disclaimer in `SiteFooter`.
- Commit the already-generated `public/assets/banner-discord.png` (`1200×420`) alongside `logo-discord.png` and cover it in `tests/unit.test.mjs`.

### Non-Goals
- Adopting the sticky 3D Canvas torus or purple `#c9c9ff` color scheme from `PatchPulse_Signal.html`.
- Replacing `Onest` font or Material You / iOS Liquid Glass / RU-EN switching.
- Converting the page into a full scroll-hijacked chapter layout (Approach 2).
- Modifying legal policy texts (`termsParagraphs`, `privacyParagraphs`) or backend API routes (`/api/live`, `/api/health`, `/api/tts-sample`).
- Adding any new npm dependencies.

### Anti-Goals (Failure Conditions)
- Breaking `<p class="opening-note">{liveSummary}</p>` SSR contract in `tests/review.test.cjs`.
- Breaking strict per-request nonce CSP (`src/proxy.ts`), `CopySelectionGuard` (search input MUST remain freely editable/selectable!), WCAG AA contrast (`>= 4.5:1`) in Light/Dark/custom Material You seeds, or `prefers-reduced-motion` / `prefers-reduced-transparency`.
- Leaving any «вы»/«ты» inconsistency in Russian UI copy or any em-dash (`—`) in marketing copy.
- Creating dead/unused i18n keys or drifting keys between `ru.ts` and `en.ts`.

---

## 3. Hard Technical Constraints

1. **Zero new npm dependencies** (`package.json` untouched).
2. **FSD boundaries:** `SearchIcon` (and optional `PlusIcon` or pure CSS `+`) live in `src/shared/ui/Icons.tsx` and export via `src/shared/index.ts`; cross-widget navigation (`onOpenProfile`, `onOpenFullLfg`) stays coordinated in `src/views/home/ui/HomeInteractive.tsx`.
3. **Contract tests:** `tests/review.test.cjs` `.opening-note` regex and CSP checks remain green; `tests/unit.test.mjs` deep RU/EN dictionary parity test, zero-empty-leaf test, and asset checks remain green and expand to cover `banner-discord.png` (`1200×420`), command search filtering helper, and zero em-dashes in marketing copy.
4. **CopySelectionGuard:** `<input type="search">` is already permitted by `tag === "INPUT"` in `ThemeRegistry.tsx`, and `.cmd-table` carries `data-allow-copy="true"`. Ensure the search input has accessible focus outline and clear UX on both desktop and mobile (`<= 600px`).
5. **Local verification:** No local `node`/`npm` on Windows host — run static Python checks locally, review whole branch with fresh reviewer subagent, push to GitHub Actions CI (`tsc --noEmit`, `next build`, `test:unit`, `test:review`).

---

## 4. Approaches Considered

| Approach | Summary | Trade-offs | Decision |
|---|---|---|---|
| **1. Editorial Copy Overhaul + Best Signal UX Patterns** | Complete human-voice RU+EN copy rewrite (scenario-driven, uniform «ты», zero em-dashes, `/profile` prominence) + numbered eyebrows, bolder `h2`, command search + contrasted handbook band, split changelog with `<details>` archive, collapsible footer legal. Keeps live Discord preview, real TTS, Material You/Liquid Glass, teal brand. | Solves the root copy problem AND dramatically elevates visual rhythm/utility with zero regression risk on mobile or live API features. | **Selected by user** |
| **2. Full Scroll-Storytelling Chapters with Sticky Live Discord** | Replace current flow with a `PatchPulse_Signal`-style 5-chapter sticky split where scrolling switches live Discord tabs automatically. | High wow-factor, but heavy layout rework and sticky-height friction on mobile/short laptops. | Rejected |
| **3. Copy-Only Rewrite** | Update `ru.ts` / `en.ts` text only without structural UX enhancements. | Fastest, but misses high-value UX gains (command search, compact changelog accordion, bolder editorial rhythm). | Rejected |

---

## 5. Detailed Design Specification

### 5.1 Human-Voice Copy Rewrite (RU & EN — Ready for Direct User Approval)

**Voice rules:** Consistent informal «ты» throughout RU (excluding formal legal modals `termsParagraphs`/`privacyParagraphs`), direct gamer-to-gamer tone, concrete scenarios over abstract feature lists, zero em-dashes (`—`).

#### Meta & SEO (`meta`) *(Builder-check resolution — aligns meta description with new voice & `/profile lol`)*
- **Description:**
  - RU: `PatchPulse: Discord-бот для патчноутов League of Legends, VALORANT, Overwatch 2, Deadlock, CS2 и Dota 2, карточек профиля /profile lol, сбора на Clash и быстрой озвучки в войсе.`
  - EN: `PatchPulse: Discord bot for League of Legends, VALORANT, Overwatch 2, Deadlock, CS2, and Dota 2 patch notes, /profile lol cards, Clash LFG signups, and fast voice TTS.`

#### Hero (`opening`)
- **H1:**
  - RU: `Патчи, сбор на Clash и озвучка прямо в твоём Discord`
  - EN: `Patch notes, Clash signups, and voice TTS inside Discord`
- **Copy:**
  - RU: `Вышел патч: в канал прилетает короткая сводка вместо простыни текста. Собрались на Clash: пять кнопок ролей заменяют перекличку в чате. Сел микрофон: пишешь боту в ЛС, и он говорит за тебя в войсе.`
  - EN: `Patch drops: a short summary hits your channel instead of a wall of text. Clash night: five role buttons replace chat polls. Dead mic: DM the bot and it speaks for you in voice.`
- **Setup hint (fallback when offline):**
  - RU: `Настраивается за минуту командой /setup, без логинов и веб-панелей.`
  - EN: `Set up in a minute with /setup, no logins or web dashboards.`

#### Section 01 — Features (`features`)
- **Eyebrow:** RU `01 / Что делает бот` · EN `01 / What it handles`
- **Heading:** RU `Меньше вкладок, больше игры` · EN `Fewer tabs, more games`
- **Sub:** RU `Один бесплатный бот закрывает четыре бытовые задачи сервера, ради которых обычно держат трёх ботов и пять открытых сайтов.` · EN `One free bot handles four everyday server chores that usually take three bots and five open browser tabs.`
- **Spotlight (Patch Notes):**
  - Title: RU `Патчноут за 10 секунд, а не простыня на три экрана` · EN `Read a patch in 10 seconds, not a three-screen scroll`
  - Copy: RU `League of Legends, VALORANT, Overwatch 2, Deadlock, CS2 и Dota 2. Бот сам забирает обновления, группирует правки по героям и прячет длинные списки под кнопку «Подробнее», чтобы чат не тонул в тексте.` · EN `League of Legends, VALORANT, Overwatch 2, Deadlock, CS2, and Dota 2. The bot pulls updates automatically, groups hero tweaks, and folds long notes under «Read more» so your chat stays readable.`
  - Muted: RU `Привязываешь нужные каналы через /game: можно включить авто-ветки под обсуждение и пинг роли.` · EN `Bind channels per game with /game: toggle discussion auto-threads and optional role pings.`
- **Clash Card:**
  - Title: RU `Собрать пятёрку без «кто в лес?» на полчата` · EN `Fill a 5-stack without ten minutes of chat chaos`
  - Copy: RU `Бот сам создаёт события Clash в расписании Discord и напоминает до старта. Вызываешь /clash_lfg, и каждый занимает свою линию в один клик, а состав переживает перезапуск бота.` · EN `Creates Discord Clash events automatically and reminds everyone before lock-in. Run /clash_lfg so teammates claim Top through Support in one click, with rosters surviving bot restarts.`
- **Voice Row:**
  - Title: RU `Нет микрофона или все спят? Пиши в личку` · EN `Dead mic or late-night game? Just send a DM`
  - Copy: RU `Кидаешь фразу боту в ЛС, и через секунду он зачитывает её в твоём войсе. Ссылки сокращает до слова «ссылка», упоминания чистит, а английские коллы вроде «push mid» сам озвучивает английским голосом.` · EN `DM a line to the bot and it speaks in your voice channel in about a second. Links shorten cleanly, raw mentions vanish, and mixed English/Russian callouts switch voices automatically.`
- **Profile, Status & Privacy Row:**
  - Title: RU `Профиль LoL, статус серверов и никаких логов` · EN `LoL profiles, server status, and zero logs`
  - Copy: RU `Команда /profile lol вытаскивает ранг, недавнюю форму (DPM, KDA, винрейт) и топ чемпионов прямо в чат со ссылками на DPM.lol. Плюс /status покажет сбои Riot, а /rotation выдаст бесплатных чемпионов недели. Тексты озвучки нигде не сохраняются.` · EN `Run /profile lol for Solo/Flex rank, recent DPM and KDA form, and top champions with DPM.lol links. Check Riot outages with /status and weekly free champions with /rotation. Voice texts are never stored.`
  - Action link button (NEW): RU `Посмотреть /profile ↑` · EN `Preview /profile ↑` (calls `onOpenProfile` in `HomeInteractive`, switching `DiscordPreview` to `"profile"` and scrolling smoothly to `#live-preview`).

#### Section 02 — Voice TTS (`tts`)
- **Eyebrow:** RU `02 / Голосовая озвучка` · EN `02 / Voice TTS`
- **Heading:** RU `Говори в войсе, не засоряя текстовый чат` · EN `Speak in voice without spamming text chat`
- **Sub:** RU `Пишешь боту в личные сообщения, и никто не видит твоих реплик в каналах сервера. Послушай реальные голоса ниже.` · EN `Message the bot privately in DMs so text channels stay clean. Listen to the real bot voices below.`
- **Steps:**
  1. RU `1. Зайди в войс и напиши в ЛС` / `Можно и через /say прямо на сервере. Главное, чтобы ты уже сидел в голосовом канале.`  
     EN `1. Join voice and DM the bot` / `Or run /say in any server channel. Just be connected to a voice channel first.`
  2. RU `2. Мусор в тексте чистится сам` / `Длинные ссылки превращаются в короткое «ссылка», теги упоминаний исчезают, а кастомные эмодзи читаются по имени.`  
     EN `2. Chat clutter gets cleaned up` / `Long links turn into a short spoken word, raw mention tags disappear, and custom emoji names read aloud.`
  3. RU `3. Язык переключается на лету` / `Стоит Светлана, а ты написал «push mid»? Фразу прочитает Jenny, а русскую реплику снова Светлана.`  
     EN `3. Language switches mid-session` / `Set to Svetlana and typed «push mid»? Jenny reads the English callout, and Svetlana returns for Russian lines.`
  4. RU `4. Очередь и мгновенная тишина` / `Несколько сообщений подряд не перебивают друг друга. Команда /stop обрывает речь сразу, а из пустой комнаты бот выходит сам.`  
     EN `4. Queued and easy to stop` / `Back-to-back messages queue cleanly without cutting off. /stop interrupts immediately, and the bot leaves empty rooms on its own.`

#### Section 03 — Commands (`commands`)
- **Eyebrow:** RU `03 / Справочник команд` · EN `03 / Command directory`
- **Heading:** RU `Все 14 команд` · EN `All 14 commands`
- **Sub:** RU `Вся настройка живёт внутри Discord. Выбирай категорию, ищи по слову и копируй команду в один клик.` · EN `Everything lives inside Discord. Filter by category, search by keyword, and copy any command in one click.`
- **Search UI strings (NEW):**
  - `searchPlaceholder`: RU `Найти команду…` · EN `Find a command…`
  - `searchAria`: RU `Поиск по командам` · EN `Search commands`
  - `searchEmpty`: RU `По этому запросу команд не нашлось.` · EN `No commands match that search.`
  - `searchClearAria`: RU `Очистить поиск` · EN `Clear search`

#### Section 04 — Changelog (`changelog`)
- **Eyebrow:** RU `04 / Журнал обновлений` · EN `04 / Changelog`
- **Heading:** RU `Что нового в боте` · EN `What shipped lately`
- **Sub:** RU `Свежие релизы подтягиваются напрямую из API бота.` · EN `Release notes sync straight from the running bot API.`
- **Version caption (NEW):** `versionCaption`: RU `текущая версия` · EN `current release`

#### Section 05 — Install (`install`)
- **Eyebrow:** RU `05 / Подключение` · EN `05 / Setup`
- **Heading:** RU `Подключается за минуту` · EN `Live on your server in a minute`
- **Sub:** RU `Добавил бота, привязал каналы, и он уже работает. Без регистрации на сайте.` · EN `Invite the bot, bind your game channels, and you are done. No account required.`
- **Steps:**
  1. RU `Открой ссылку справа и выбери свой сервер Discord.` · EN `Open the invite link on the right and choose your Discord server.`
  2. RU `Привяжи каналы игр через /game и общие опции через /setup.` · EN `Bind game channels with /game and server defaults with /setup.`
  3. RU `Зайди в голосовой канал и напиши боту в личку: озвучка заработает сразу.` · EN `Hop into a voice channel and DM the bot: TTS works right away.`

#### Preview Microcopy (`preview` — RU informal «ты» parity, builder-check resolution)
To eliminate «вы»/«ты» contradictions inside the Hero preview, update the 6 remaining formal imperatives in `ru.ts` (EN untouched):
- `truncatedHint`: `Показано превью, нажми «Читать полностью»`
- `lfgHintBefore`: `Нажми `
- `statusDemoDesc`: `Подключи локальный API бота, чтобы видеть живой статус серверов Riot.`
- `statusRateLimited`: `Слишком частые запросы, попробуй через минуту`
- `profileDemoHint`: `Подключи локальный API бота, чтобы видеть живую карточку профиля из Riot API.`
- `profileDisabledHint`: `Превью профиля на сайте отключено в настройках бота. Используй /profile lol в Discord, чтобы посмотреть статистику любого игрока.`

#### Footer (`footer`)
- **Legal toggle (NEW):** `legalToggle`: RU `Правовая информация и товарные знаки` · EN `Legal & trademark notice`

---

### 5.2 Editorial Typography & Numbered Section Eyebrows (`globals.css` + Section Components)

- Add `.section-kicker`: `display: inline-flex; align-items: center; gap: 10px; font-family: var(--pp-font-mono), monospace; font-size: 0.72rem; letter-spacing: 0.06em; text-transform: uppercase; color: var(--pp-teal); margin-bottom: 12px;` with a `22px × 1px` leading rule (`::before` in `var(--pp-teal)` at `0.65` opacity).
- Upgrade `.band-head` on desktop (`> 900px`) to an editorial 2-column grid (`display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); align-items: end; gap: 28px; margin-bottom: 38px;`) where the left cell holds `.section-kicker` + `h2`, and the right cell holds the concise subtitle `p` (right-aligned or start-aligned cleanly; stacked to 1 column on `<= 900px`). For `CommandsDirectory`, keep the subtitle right-aligned above the controls toolbar (filters + search input sit on one dedicated `.cmd-controls` bar right beneath `.band-head`).
- Increase `.band-head h2` display scale to `clamp(1.85rem, 3.3vw, 2.55rem)`, `font-weight: 700`, `line-height: 1.08`, `letter-spacing: -0.035em` (keeping `Onest` crisp and legible in Cyrillic without colliding lines).
- **Section 05 placement (builder call):** Keep `05 / Подключение` (`05 / Setup`) eyebrow directly inside `.install-panel` above `.install-heading`, preserving the compact side-by-side CTA card silhouette.
- **Light-mode WCAG AA token fix (builder call):** In `src/shared/lib/theme/material-you.ts` (Light branch), compute `primary` (`--pp-teal`) with `ensureContrastHsl(hue, primarySat, 0.28, panel, 4.7, "darker")` (and update the SSR fallback in `src/app/globals.css` Light block from `#107f76` to `#0d756d`, hover `#095c55`) so `var(--pp-teal)` guarantees `>= 4.5:1` WCAG AA contrast on `--pp-panel`, `--pp-surface-low`, `--pp-canvas`, AND against `#ffffff` button text across every Material You light seed. Expand `tests/unit.test.mjs` to assert `contrastRatio(light.primary, light.panel) >= 4.5` and `contrastRatio(light.primary, light.surfaceLow) >= 4.5`.

### 5.3 Contrasted Commands Handbook Band + Live Search (`CommandsSection.tsx`, `CommandsDirectory.tsx`, `commands.ts`)

- Give `#commands` (`CommandsSection.tsx`) the class `band band-handbook`:
  - Background `var(--pp-surface-low)` with subtle horizontal ledger lines (`repeating-linear-gradient(0deg, transparent 0 58px, var(--pp-line) 58px 59px)` at very low opacity via `::before` pseudo-element, `opacity: 0.28`, disabled cleanly in `prefers-reduced-transparency` / Liquid Glass uses translucent `--pp-glass-panel` card framing inside the band so the glass aesthetic stays coherent).
- Extract a pure, unit-testable helper `filterCommands(commands, category, query, descriptions)` in `src/features/commands-filter/model/commands.ts`:
  - Trims & lowercases `query`; matches against `cmd.name` OR `(descriptions[cmd.name] ?? "")` in addition to category filter (`"all"` or exact `cmd.cat`).
- In `CommandsDirectory.tsx`:
  - Render `.cmd-controls` flex row (`justify-content: space-between; align-items: center; gap: 14px; flex-wrap: wrap; margin-bottom: 14px;`) holding the category `<Tabs>` on the left and a sleek `.cmd-search-wrap` on the right (`<SearchIcon size={15} />` + `<input type="search" ...>` + optional clear `<button>` using `CloseIcon` when query is non-empty).
  - When `visible.length === 0`, show `<p className="cmd-empty" role="status">{t.commands.searchEmpty}</p>` inside `.cmd-table`.
  - Keep `hasSwitched` gating on `.pp-tab-stage` only when switching categories (not on every keystroke while typing search, so typing feels instantaneous with zero flicker!).

### 5.4 Split Changelog Layout & Collapsible `<details>` Archive (`ChangelogSection.tsx`, `globals.css`)

- Structure `ChangelogSection.tsx` as a 2-column `.changelog-layout` (`grid-template-columns: 0.62fr 1.38fr; gap: 48px; align-items: start;`, collapsing to `1fr` on `<= 900px`):
  - **Left column (`.changelog-intro`):** `.section-kicker` (`04 / ...`), `<h2>`, `<p>`, plus a crisp live version block (`.changelog-version` displaying `overview.bot.version` in `IBM Plex Mono` `clamp(2rem, 3vw, 2.75rem)` colored `var(--pp-teal)`, with `.changelog-version-meta` showing `${latest.date} · ${t.changelog.versionCaption}` when available).
  - **Right column (`.changelog-feed`):**
    - Latest release stays as the prominent `.latest-note` card at top.
    - Archive items render inside `.archive-list` as native `<details className="archive-accordion">` elements:
      - `<summary className="archive-summary">`: monospace date + tag, bold release title (`<h3>` or `<strong>`), and a right-aligned `+` indicator (`CloseIcon` rotated 45deg or pure CSS `+` rotating `45deg` on `[open]`, `transition: transform 200ms var(--pp-ease-out)` respecting `prefers-reduced-motion`).
      - `<div className="archive-panel">`: release paragraphs (`entry.paragraphs.map(...)`), clean readable typography.
      - Zero client-side JS state needed, native keyboard/screen-reader accessibility, keeps the bottom half of the page tight and scannable.

### 5.5 `/profile` Jump Action in Features (`HomeInteractive.tsx`, `FeaturesShowcase.tsx`)

- Extend `HomeInteractive.tsx` with `handleOpenProfile` (sets `previewTab("profile")` and smoothly scrolls to `previewRef.current`, matching `handleOpenFullLfg`).
- Pass `onOpenProfile={handleOpenProfile}` into `FeaturesShowcase`.
- In `FeaturesShowcase.tsx`, inside the second `.utility-row` ("Профиль LoL, статус серверов и никаких логов"), render a clean tonal link-button (`t.features.openProfilePreview`, e.g. `Посмотреть /profile ↑` / `Preview /profile ↑`) styled consistently with `MiniClashPreview`'s `Открыть полную карточку ↑` action.

### 5.6 Collapsible Legal Disclaimer in Footer (`SiteFooter.tsx`)

- Wrap the two trademark disclaimer `<p>` paragraphs inside `<details className="legal-details"><summary>{t.footer.legalToggle}</summary><div className="legal">...</div></details>`, keeping the footer slim while preserving every word of Riot/Valve/Blizzard/Discord legal attribution in the DOM.

### 5.7 `SearchIcon` & `banner-discord.png` Asset Tracking

- Add `SearchIcon` (`viewBox="0 0 20 20"`, `strokeWidth="1.5"`) to `src/shared/ui/Icons.tsx` and export via `src/shared/index.ts`.
- Include `public/assets/banner-discord.png` (`1200×420`) in the commit and add its `1200×420` PNG dimension assertion to `tests/unit.test.mjs`.

---

## 6. Left to the Builder

- Exact CSS hover/focus shades for `.cmd-search-input` and `.archive-accordion` across Dark, Light, and Liquid Glass (using `--pp-*` tokens only).
- Whether the `+` toggle in `.archive-summary` uses a crisp inline `<svg>` `PlusIcon` (1.5px stroke) or pure CSS pseudo-elements (both stay uniform with `Icons.tsx`).
- Exact responsive spacing adjustments at `<= 900px` and `<= 600px` so `.cmd-controls` and `.changelog-layout` stack with zero horizontal overflow.
- Unit test case coverage details for `filterCommands` (case-insensitivity, whitespace trimming, Cyrillic/Latin matching, empty query, category + query intersection) and zero-em-dash assertion across marketing sections of `ruDictionary` / `enDictionary`.
