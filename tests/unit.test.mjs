// Fast unit tests for pure PatchPulse Site helpers (Node 22.15+ / Node 26 native TypeScript).
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { registerHooks } from "node:module";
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
