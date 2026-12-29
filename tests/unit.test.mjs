// Fast unit tests for pure PatchPulse Site helpers (Node 22.15+ / Node 26 native TypeScript).
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

// Resolve extensionless relative TypeScript imports and stub Next.js `server-only` marker.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "server-only") {
      return {
        url: "data:text/javascript,export {};",
        format: "module",
        shortCircuit: true,
      };
    }
    if (specifier.startsWith("./") || specifier.startsWith("../")) {
      const parentURL = context.parentURL || pathToFileURL(`${process.cwd()}/`).href;
      const candidate = new URL(specifier, parentURL);
      if (candidate.protocol === "file:") {
        const fsPath = fileURLToPath(candidate);
        for (const path of [fsPath, `${fsPath}.ts`, `${fsPath}/index.ts`]) {
          try {
            if (statSync(path).isFile()) {
              return nextResolve(pathToFileURL(path).href, context);
            }
          } catch {}
        }
      }
    }
    return nextResolve(specifier, context);
  },
});

const sanitize = await import("../src/shared/lib/sanitize.ts");
const rateLimit = await import("../src/shared/lib/rate-limit.ts");
const materialYou = await import("../src/shared/lib/theme/material-you.ts");
const { BOT_COMMANDS, filterCommands } = await import(
  "../src/features/commands-filter/model/commands.ts"
);
const { chapterToStageTarget, resolveActiveChapter, resolveRailChapter } = await import(
  "../src/widgets/story-showcase/model/story.ts"
);
const { computeSpectrumBars, formatAudioTime } = await import(
  "../src/features/tts-playground/model/audioVisualizer.ts"
);
const { ruDictionary } = await import("../src/shared/lib/i18n/locales/ru.ts");
const { enDictionary } = await import("../src/shared/lib/i18n/locales/en.ts");

const REPO_ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");

function srgbToLinear(c) {
  const n = c / 255;
  return n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4;
}

function contrastRatio(hexA, hexB) {
  const parse = (hex) => {
    const num = Number.parseInt(hex.replace("#", ""), 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
  };
  const lum = (hex) => {
    const [r, g, b] = parse(hex);
    return 0.2126 * srgbToLinear(r) + 0.7152 * srgbToLinear(g) + 0.0722 * srgbToLinear(b);
  };
  const l1 = lum(hexA);
  const l2 = lum(hexB);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

test("safeHttpUrl accepts http(s) and rejects XSS protocols, control chars, and credentials", () => {
  assert.equal(sanitize.safeHttpUrl("https://slatejournal.xyz/news?a=1"), "https://slatejournal.xyz/news?a=1");
  assert.equal(sanitize.safeHttpUrl("http://example.com/path"), "http://example.com/path");
  assert.equal(sanitize.safeHttpUrl("javascript:alert(1)"), null);
  assert.equal(sanitize.safeHttpUrl("data:text/html,<script>alert(1)</script>"), null);
  assert.equal(sanitize.safeHttpUrl("file:///etc/passwd"), null);
  assert.equal(sanitize.safeHttpUrl("https://user:pass@example.com/"), null);
  assert.equal(sanitize.safeHttpUrl("https://user@example.com/"), null);
  assert.equal(sanitize.safeHttpUrl("https://example.com/\nfoo"), null);
  assert.equal(sanitize.safeHttpUrl(`https://example.com/${"a".repeat(1024)}`), null);
});

test("safeImageUrl enforces https, trusted CDN hosts, and rejects explicit ports and credentials", () => {
  assert.equal(
    sanitize.safeImageUrl("https://ddragon.leagueoflegends.com/cdn/15.1.1/img/profileicon/1.png"),
    "https://ddragon.leagueoflegends.com/cdn/15.1.1/img/profileicon/1.png",
  );
  assert.equal(
    sanitize.safeImageUrl("https://clan.fastly.steamstatic.com/images/cover.jpg"),
    "https://clan.fastly.steamstatic.com/images/cover.jpg",
  );
  assert.equal(sanitize.safeImageUrl("http://ddragon.leagueoflegends.com/cdn/1.png"), null);
  assert.equal(sanitize.safeImageUrl("https://ddragon.leagueoflegends.com:8443/cdn/1.png"), null);
  assert.equal(sanitize.safeImageUrl("https://user@ddragon.leagueoflegends.com/cdn/1.png"), null);
  assert.equal(sanitize.safeImageUrl("https://evil.example.com/img.png"), null);
});

test("clampString, clampInt, and asRecord handle malformed inputs safely", () => {
  assert.equal(sanitize.clampString("ab\u0000cd", 3), "abc");
  assert.equal(sanitize.clampString(123, 10, "fb"), "fb");
  assert.equal(sanitize.clampInt(999, 0, 100, 5), 100);
  assert.equal(sanitize.clampInt(Number.NaN, 0, 100, 5), 5);
  assert.deepEqual(sanitize.asRecord({ a: 1 }), { a: 1 });
  assert.equal(sanitize.asRecord([1, 2]), null);
  assert.equal(sanitize.asRecord(null), null);
});

test("detectPlatformSurfaceFromUA distinguishes Apple Safari/iOS from Chrome/Android/Desktop", () => {
  assert.equal(
    materialYou.detectPlatformSurfaceFromUA(
      "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1",
    ),
    "liquid",
  );
  assert.equal(
    materialYou.detectPlatformSurfaceFromUA(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15",
    ),
    "liquid",
  );
  assert.equal(
    materialYou.detectPlatformSurfaceFromUA(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    ),
    "material",
  );
  assert.equal(
    materialYou.detectPlatformSurfaceFromUA(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Edg/131.0.0.0 Safari/537.36",
    ),
    "material",
  );
  assert.equal(
    materialYou.detectPlatformSurfaceFromUA(
      "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15",
      5,
    ),
    "liquid",
  );
  assert.equal(
    materialYou.detectPlatformSurfaceFromUA(
      "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/131.0.0.0 Mobile Safari/537.36",
    ),
    "material",
  );
});

test("buildMaterialYouTokens maintains WCAG AA >= 4.5 contrast across light seeds", () => {
  const seeds = [
    ...materialYou.THEME_PRESETS.map((p) => p.hex),
    "#ffff00",
    "#00ff00",
    "#ff00ff",
    "#111111",
    "#f0f0f0",
  ];
  for (const seed of seeds) {
    const light = materialYou.buildMaterialYouTokens(seed, "light", false);
    assert.ok(
      contrastRatio(light.primary, light.onPrimary) >= 4.5,
      `Primary contrast too low for ${seed}: ${contrastRatio(light.primary, light.onPrimary)}`,
    );
    assert.ok(
      contrastRatio(light.primary, light.panel) >= 4.5,
      `Primary vs panel contrast too low for ${seed}: ${contrastRatio(light.primary, light.panel)}`,
    );
    assert.ok(
      contrastRatio(light.primary, light.panelHi) >= 4.5,
      `Primary vs panelHi contrast too low for ${seed}: ${contrastRatio(light.primary, light.panelHi)}`,
    );
    assert.ok(
      contrastRatio(light.primary, light.surfaceLow) >= 4.5,
      `Primary vs surfaceLow contrast too low for ${seed}: ${contrastRatio(light.primary, light.surfaceLow)}`,
    );
    assert.ok(
      contrastRatio(light.err, light.panel) >= 4.5,
      `Error vs panel contrast too low for ${seed}: ${contrastRatio(light.err, light.panel)}`,
    );
    assert.ok(
      contrastRatio(light.inkSoft, light.panel) >= 4.5,
      `inkSoft contrast too low for ${seed}: ${contrastRatio(light.inkSoft, light.panel)}`,
    );
    assert.ok(
      contrastRatio(light.inkFaint, light.panel) >= 4.5,
      `inkFaint contrast too low for ${seed}: ${contrastRatio(light.inkFaint, light.panel)}`,
    );
    assert.ok(
      contrastRatio(light.onPrimaryContainer, light.primaryContainer) >= 4.5,
      `primaryContainer contrast too low for ${seed}`,
    );
  }
});

test("checkRateLimit enforces per-key window limits and returns retryAfterSecs", () => {
  const key = `unit-test-${Date.now()}`;
  assert.equal(rateLimit.checkRateLimit(key, 3).allowed, true);
  assert.equal(rateLimit.checkRateLimit(key, 3).allowed, true);
  assert.equal(rateLimit.checkRateLimit(key, 3).allowed, true);
  const blocked = rateLimit.checkRateLimit(key, 3);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSecs >= 1);
  // Distinct key stays unaffected
  assert.equal(rateLimit.checkRateLimit(`${key}-other`, 3).allowed, true);
});

function collectShapeEntries(obj, prefix = "") {
  const entries = [];
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) {
      entries.push([`${path}.length`, v.length]);
      v.forEach((item, idx) => {
        if (item && typeof item === "object") {
          entries.push(...collectShapeEntries(item, `${path}[${idx}]`));
        } else {
          entries.push([`${path}[${idx}]`, item]);
        }
      });
    } else if (v && typeof v === "object") {
      entries.push(...collectShapeEntries(v, path));
    } else {
      entries.push([path, v]);
    }
  }
  return entries.sort(([a], [b]) => a.localeCompare(b));
}

const ALLOWED_EMPTY_I18N_KEYS = new Set(["preview.rotationUpToLvlSuffix"]);

test("RU and EN i18n dictionaries share identical nested keys and non-empty strings", () => {
  const ruEntries = collectShapeEntries(ruDictionary);
  const enEntries = collectShapeEntries(enDictionary);
  assert.deepEqual(
    ruEntries.map(([k]) => k),
    enEntries.map(([k]) => k),
  );
  for (const [locale, entries] of [
    ["ru", ruEntries],
    ["en", enEntries],
  ]) {
    for (const [key, val] of entries) {
      if (typeof val === "string" && !ALLOWED_EMPTY_I18N_KEYS.has(key)) {
        assert.ok(val.trim().length > 0, `Empty string for ${locale}.${key}`);
      }
    }
  }
  assert.ok(ruDictionary.story.chapters.patches.kicker.startsWith("01 /"));
  assert.ok(ruDictionary.commands.kicker.startsWith("05 /"));
  assert.ok(ruDictionary.changelog.kicker.startsWith("06 /"));
  assert.ok(ruDictionary.install.kicker.startsWith("07 /"));
});

test("RU and EN marketing copy avoid em-dashes and keep RU informal tone consistent", () => {
  const marketingSections = [
    "meta",
    "common",
    "nav",
    "theme",
    "opening",
    "preview",
    "story",
    "tts",
    "commands",
    "changelog",
    "install",
  ];
  const formalRuRe =
    /(?<![A-Za-zА-Яа-яЁё])(вы|вам|вами|вас|ваш|ваша|ваше|ваши|вашем|вашему|вашего|вашей|ваших|вашим|вашими|нажмите|подключите|попробуйте|используйте|напишите|послушайте|выберите|зайдите|откройте|привяжите|проверьте|добавьте|вызовите|посмотрите|скопируйте)(?![A-Za-zА-Яа-яЁё])/i;

  for (const [locale, dict] of [
    ["ru", ruDictionary],
    ["en", enDictionary],
  ]) {
    const subset = Object.fromEntries(marketingSections.map((key) => [key, dict[key]]));
    subset.footerControls = {
      addDiscord: dict.footer.addDiscord,
      terms: dict.footer.terms,
      privacy: dict.footer.privacy,
      legalToggle: dict.footer.legalToggle,
    };
    for (const [key, val] of collectShapeEntries(subset)) {
      if (typeof val !== "string") continue;
      assert.ok(!val.includes("\u2014"), `${locale}.${key} must not contain em-dash (—)`);
      if (locale === "ru") {
        assert.doesNotMatch(
          val,
          formalRuRe,
          `ru.${key} mixes formal «вы» into informal RU copy: ${val}`,
        );
      }
    }
  }
});

test("filterCommands filters by category, trimmed case-insensitive query, and localized descriptions", () => {
  assert.equal(
    filterCommands(BOT_COMMANDS, "all", "", enDictionary.commands.descriptions).length,
    BOT_COMMANDS.length,
  );
  assert.deepEqual(
    filterCommands(BOT_COMMANDS, "clash", "   ", enDictionary.commands.descriptions).map(
      (c) => c.name,
    ),
    ["/clash", "/clash_lfg"],
  );
  assert.deepEqual(
    filterCommands(BOT_COMMANDS, "all", "  PROFILE ", enDictionary.commands.descriptions).map(
      (c) => c.name,
    ),
    ["/profile"],
  );
  assert.deepEqual(
    filterCommands(BOT_COMMANDS, "all", "  dpm.lol ", ruDictionary.commands.descriptions).map(
      (c) => c.name,
    ),
    ["/profile"],
  );
  assert.deepEqual(
    filterCommands(BOT_COMMANDS, "all", "ПЯТЁРКИ", ruDictionary.commands.descriptions).map(
      (c) => c.name,
    ),
    ["/clash_lfg"],
  );
  assert.deepEqual(
    filterCommands(BOT_COMMANDS, "tts", "profile", enDictionary.commands.descriptions),
    [],
  );
  assert.deepEqual(
    filterCommands(BOT_COMMANDS, "all", "nonexistent-xyz", enDictionary.commands.descriptions),
    [],
  );
});

test("Brand SVG assets and PNG exports match safe-zone and dimension contracts", () => {
  const assetsDir = join(REPO_ROOT, "public", "assets");
  for (const [svgFile, expectedViewBox] of [
    ["logo.svg", "0 0 512 512"],
    ["logo-transparent.svg", "0 0 512 512"],
    ["patch-cover.svg", "0 0 800 320"],
    ["banner.svg", "0 0 1200 420"],
  ]) {
    const svg = readFileSync(join(assetsDir, svgFile), "utf8");
    assert.match(svg, new RegExp(`viewBox="${expectedViewBox}"`), `${svgFile} viewBox mismatch`);
    assert.ok(svg.includes("</svg>"), `${svgFile} missing closing </svg>`);
  }

  const logoSvg = readFileSync(join(assetsDir, "logo.svg"), "utf8");
  // No nested inner tile rect with positive x/y offset
  assert.doesNotMatch(logoSvg, /<rect[^>]*\bx="[1-9]\d*"/);
  for (const markFile of ["logo.svg", "logo-transparent.svg"]) {
    const svg = readFileSync(join(assetsDir, markFile), "utf8");
    const dotMatch = svg.match(
      /<circle[^>]*cx="(\d+(?:\.\d+)?)"[^>]*cy="(\d+(?:\.\d+)?)"[^>]*r="(\d+(?:\.\d+)?)"/,
    );
    assert.ok(dotMatch, `${markFile} must define an amber ping circle`);
    const [, cx, cy, r] = dotMatch.map(Number);
    assert.ok(cx > 256 && cy < 256, `${markFile} amber dot must sit in upper-right quadrant`);
    const outerDist = Math.hypot(cx - 256, cy - 256) + r;
    assert.ok(
      outerDist <= 215,
      `${markFile} amber dot outer edge ${outerDist.toFixed(1)}px exceeds 215px Discord safe zone`,
    );
  }

  for (const [file, expW, expH] of [
    ["logo-discord.png", 512, 512],
    ["og-preview.png", 1200, 630],
    ["banner-discord.png", 1200, 420],
  ]) {
    const buf = readFileSync(join(assetsDir, file));
    assert.equal(buf.subarray(0, 8).toString("hex"), "89504e470d0a1a0a", `${file} must be a valid PNG`);
    assert.equal(buf.readUInt32BE(16), expW, `${file} width mismatch`);
    assert.equal(buf.readUInt32BE(20), expH, `${file} height mismatch`);
  }
});

test("OpeningSection preserves the <p className='opening-note'> contract for review.test.cjs", () => {
  const openingTsx = readFileSync(
    join(REPO_ROOT, "src", "widgets", "opening", "ui", "OpeningSection.tsx"),
    "utf8",
  );
  assert.ok(
    openingTsx.includes('<p className="opening-note">{liveSummary}</p>'),
    "OpeningSection.tsx must keep <p className=\"opening-note\">{liveSummary}</p>",
  );
});

test("Dark-card copy/chip contrast, screen-reader faces, and Hero LCP stay protected", () => {
  const inviteTsx = readFileSync(
    join(REPO_ROOT, "src", "features", "invite-copy", "ui", "CopyInviteButton.tsx"),
    "utf8",
  );
  assert.ok(inviteTsx.includes('aria-hidden={status !== "idle"}'));
  assert.ok(inviteTsx.includes('aria-hidden={status !== "copied"}'));
  assert.ok(inviteTsx.includes('aria-hidden={status !== "error"}'));
  assert.ok(contrastRatio("#5ee18a", "#1e2128") >= 4.5);
  assert.ok(contrastRatio("#ff7b7b", "#1e2128") >= 4.5);

  const previewTsx = readFileSync(
    join(REPO_ROOT, "src", "widgets", "discord-preview", "ui", "DiscordPreview.tsx"),
    "utf8",
  );
  assert.ok(
    previewTsx.includes('hasSwitched ? "pp-tab-stage" : undefined'),
    "DiscordPreview must avoid animating initial mount from opacity 0",
  );

  const stylesDir = join(REPO_ROOT, "src", "app", "styles");
  const cssParts = [
    "base.css",
    "story.css",
    "preview.css",
    "sections.css",
    "responsive-and-modes.css",
  ].map((file) => readFileSync(join(stylesDir, file), "utf8"));
  const allCss = cssParts.join("\n");

  const bodyRule = allCss.match(/\bbody\s*\{[^}]*\}/)?.[0] ?? "";
  assert.ok(bodyRule.includes("overflow-x: clip;"), "body must use overflow-x: clip for sticky");
  const stickyHostRule =
    allCss.match(/section\.band\.band-sticky-host\s*\{[^}]*\}/)?.[0] ?? "";
  assert.ok(
    stickyHostRule.includes("content-visibility: visible;"),
    "band-sticky-host must disable content-visibility: auto",
  );
  const storyShellRule = allCss.match(/\.story-shell\s*\{[^}]*\}/)?.[0] ?? "";
  assert.doesNotMatch(
    storyShellRule,
    /overflow\s*:\s*(hidden|auto|scroll)/,
    ".story-shell must not trap position: sticky",
  );
  assert.ok(!allCss.includes("transition: all"), "CSS layers must never use transition: all");

  // Strict copy/selection protection: .install-steps, .dc-card, .MuiDialog-paper must not allow selection
  const allowCopyBlock = allCss.match(/\[data-allow-copy="true"\][^{]*\{[^}]*\}/)?.[0] ?? "";
  assert.ok(allowCopyBlock.includes(".cmd-table"), "Command table stays selectable");
  assert.doesNotMatch(
    allowCopyBlock,
    /\.install-steps|\.dc-card|\.MuiDialog-paper/,
    "Install steps, Discord preview cards, and dialogs must block selection",
  );
  const themeRegistryTsx = readFileSync(
    join(REPO_ROOT, "src", "app", "providers", "ThemeRegistry.tsx"),
    "utf8",
  );
  assert.doesNotMatch(
    themeRegistryTsx,
    /\.install-steps|\.dc-card|\.MuiDialog-paper/,
    "CopySelectionGuard must not whitelist .install-steps, .dc-card, or .MuiDialog-paper",
  );
});

test("resolveActiveChapter and chapterToStageTarget map scroll positions predictably", () => {
  assert.equal(resolveActiveChapter([], 900, 300, "clash"), "clash");
  assert.equal(
    resolveActiveChapter(
      [
        { id: "hero", top: 0, bottom: 800 },
        { id: "patches", top: 800, bottom: 1400 },
      ],
      900,
      40,
    ),
    "hero",
  );
  assert.equal(
    resolveActiveChapter(
      [
        { id: "hero", top: -700, bottom: 100 },
        { id: "patches", top: 100, bottom: 700 },
        { id: "clash", top: 700, bottom: 1300 },
      ],
      900,
      700,
    ),
    "patches",
  );
  assert.equal(
    resolveActiveChapter(
      [
        { id: "patches", top: -900, bottom: -300 },
        { id: "tts", top: -300, bottom: 520 },
        { id: "profile", top: 520, bottom: 1120 },
      ],
      900,
      1900,
    ),
    "tts",
  );
  assert.equal(
    resolveActiveChapter(
      [
        { id: "patches", top: -1800, bottom: -1200 },
        { id: "profile", top: -600, bottom: -100 },
      ],
      900,
      2800,
    ),
    "profile",
  );
  assert.deepEqual(chapterToStageTarget("hero"), { mode: "discord", tab: "news" });
  assert.deepEqual(chapterToStageTarget("clash"), { mode: "discord", tab: "lfg" });
  assert.deepEqual(chapterToStageTarget("tts"), { mode: "tts" });
  assert.deepEqual(chapterToStageTarget("profile"), { mode: "discord", tab: "profile" });

  assert.equal(resolveRailChapter("tts", "news", "hero"), "tts");
  assert.equal(resolveRailChapter("discord", "profile", "hero"), "profile");
  assert.equal(resolveRailChapter("discord", "lfg", "patches"), "clash");
  assert.equal(resolveRailChapter("discord", "clash", "patches"), "clash");
  assert.equal(resolveRailChapter("discord", "news", "profile"), "patches");
  assert.equal(resolveRailChapter("discord", "status", "hero"), "patches");
  assert.equal(resolveRailChapter("discord", "rotation", "clash"), "clash");
});

test("computeSpectrumBars and formatAudioTime produce symmetrical clamped visualizer frames", () => {
  const silent = computeSpectrumBars(new Uint8Array(32), 32);
  assert.equal(silent.bars.length, 32);
  assert.equal(silent.energy, 0);
  assert.ok(silent.bars.every((h) => h >= 0.14 && h <= 1));

  const loudBins = new Uint8Array(32).fill(240);
  const loud = computeSpectrumBars(loudBins, 32);
  assert.equal(loud.bars.length, 32);
  assert.ok(loud.energy > 0.85 && loud.energy <= 1);
  assert.ok(Math.abs(loud.bars[0] - loud.bars[31]) < 0.001, "Spectrum bars should be symmetrical");
  assert.ok(loud.bars[15] > loud.bars[0], "Center vocal bars should peak higher than outer edges");

  assert.equal(formatAudioTime(-5), "0:00");
  assert.equal(formatAudioTime(Number.NaN), "0:00");
  assert.equal(formatAudioTime(5.9), "0:05");
  assert.equal(formatAudioTime(65.2), "1:05");
});
