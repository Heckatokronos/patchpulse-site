import type { Metadata } from "next";
import { Anton, Archivo, Oswald } from "next/font/google";
import React from "react";

const anton = Anton({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--hc-font-anton",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["cyrillic", "latin"],
  weight: ["700"],
  variable: "--hc-font-cyr",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--hc-font-staff",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PATCHPULSE // HERO STAGE EDITION",
  description:
    "Alternate poster edition of PatchPulse Discord bot — tabloid headlines on a blackout stage.",
};

export default function HeroEasterEggLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${anton.variable} ${oswald.variable} ${archivo.variable}`}>{children}</div>
  );
}
