import type { Metadata } from "next";
import { IBM_Plex_Mono, Onest } from "next/font/google";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter";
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
});

export const metadata: Metadata = {
  title: "PatchPulse - Патчноуты, Clash и голос для Discord",
  description:
    "PatchPulse - Discord-бот для патчноутов League of Legends, Deadlock и Counter-Strike 2, сбора команд на Clash и быстрой голосовой озвучки.",
  icons: {
    icon: [{ url: "/assets/logo.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    type: "website",
    title: "PatchPulse - Патчноуты, Clash и голос для Discord",
    description:
      "Официальные обновления LoL, Deadlock и CS2, интерактивный сбор на Clash и быстрый TTS в голосовом канале.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" className={`${onest.variable} ${ibmPlexMono.variable}`}>
      <body>
        <AppRouterCacheProvider options={{ key: "pp" }}>
          <ThemeRegistry>{children}</ThemeRegistry>
        </AppRouterCacheProvider>
      </body>
    </html>
  );
}
