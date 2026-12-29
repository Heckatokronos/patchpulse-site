import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { IBM_Plex_Mono, Onest } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
import { DICTIONARIES } from "@/shared/lib/i18n/dictionary";
import { detectServerLocale } from "@/shared/lib/i18n/server";
import {
  buildMaterialYouTokens,
  resolveSeedHex,
  tokensToCssVars,
} from "@/shared/lib/theme";
import { readServerThemePrefs } from "@/shared/lib/theme/server";
import { ThemeRegistry } from "./providers/ThemeRegistry";
import "./styles/base.css";
import "./styles/story.css";
import "./styles/preview.css";
import "./styles/sections.css";
import "./styles/responsive-and-modes.css";

const onest = Onest({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--pp-font-sans",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500"],
  variable: "--pp-font-mono",
  display: "swap",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const locale = await detectServerLocale();
  const dict = DICTIONARIES[locale];
  return {
    metadataBase: new URL("https://slatejournal.xyz"),
    title: dict.meta.title,
    description: dict.meta.description,
    icons: {
      icon: [{ url: "/assets/logo.svg", type: "image/svg+xml" }],
    },
    openGraph: {
      type: "website",
      url: "https://slatejournal.xyz",
      siteName: "PatchPulse",
      title: dict.meta.title,
      description: dict.meta.description,
      images: [
        {
          url: "/assets/og-preview.png",
          width: 1200,
          height: 630,
          alt: dict.meta.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: dict.meta.title,
      description: dict.meta.description,
      images: ["/assets/og-preview.png"],
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0e1416" },
    { media: "(prefers-color-scheme: light)", color: "#f3fbfa" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [initialLocale, serverTheme, requestHeaders] = await Promise.all([
    detectServerLocale(),
    readServerThemePrefs(),
    headers(),
  ]);

  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  const { prefs: initialThemePrefs, platformSurface } = serverTheme;
  const ssrDataTheme =
    initialThemePrefs.mode === "system" ? "system" : initialThemePrefs.mode;
  const ssrMode = initialThemePrefs.mode === "light" ? "light" : "dark";
  const ssrSurface =
    initialThemePrefs.surface === "auto" ? platformSurface : initialThemePrefs.surface;
  const { hex, isDefaultPatchPulse } = resolveSeedHex(initialThemePrefs, null);

  // For system mode with default palette, omit inline CSS vars so @media (prefers-color-scheme: light)
  // applies at First Paint without dark->light FOUC before JS hydrates.
  const shouldEmitInlineVars = initialThemePrefs.mode !== "system" || !isDefaultPatchPulse;
  const ssrCssVars = shouldEmitInlineVars
    ? (tokensToCssVars(
        buildMaterialYouTokens(hex, ssrMode, isDefaultPatchPulse),
      ) as unknown as React.CSSProperties)
    : undefined;

  return (
    <html
      lang={initialLocale}
      data-theme={ssrDataTheme}
      data-surface={ssrSurface}
      style={ssrCssVars}
      className={`${onest.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <AppRouterCacheProvider options={{ key: "pp", nonce }}>
          <ThemeRegistry
            initialLocale={initialLocale}
            initialDictionary={DICTIONARIES[initialLocale]}
            initialThemePrefs={initialThemePrefs}
            initialPlatformSurface={platformSurface}
          >
            {children}
          </ThemeRegistry>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
