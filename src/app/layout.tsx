import type { Metadata, Viewport } from "next";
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
import "./globals.css";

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
    title: dict.meta.title,
    description: dict.meta.description,
    icons: {
      icon: [{ url: "/assets/logo.svg", type: "image/svg+xml" }],
    },
    openGraph: {
      type: "website",
      title: dict.meta.title,
      description: dict.meta.description,
    },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0d1016" },
    { media: "(prefers-color-scheme: light)", color: "#f5f8fa" },
  ],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [initialLocale, serverTheme] = await Promise.all([
    detectServerLocale(),
    readServerThemePrefs(),
  ]);

  const { prefs: initialThemePrefs, platformSurface } = serverTheme;
  const ssrMode = initialThemePrefs.mode === "light" ? "light" : "dark";
  const ssrSurface =
    initialThemePrefs.surface === "auto" ? platformSurface : initialThemePrefs.surface;
  const { hex, isDefaultPatchPulse } = resolveSeedHex(initialThemePrefs, null);
  const ssrTokens = buildMaterialYouTokens(hex, ssrMode, isDefaultPatchPulse);
  const ssrCssVars = tokensToCssVars(ssrTokens) as unknown as React.CSSProperties;

  return (
    <html
      lang={initialLocale}
      data-theme={ssrMode}
      data-surface={ssrSurface}
      style={ssrCssVars}
      className={`${onest.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <AppRouterCacheProvider options={{ key: "pp" }}>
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
