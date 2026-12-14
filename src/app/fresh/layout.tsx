import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import React from "react";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  weight: ["400", "500", "600", "700"],
  variable: "--vd-font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "PatchPulse // Fresh Apron Edition",
  description:
    "Alternate playful rounded edition of PatchPulse Discord bot in Butcher Green, Oat Canvas, and Lime Zest.",
};

export default function FreshEasterEggLayout({ children }: { children: React.ReactNode }) {
  return <div className={manrope.variable}>{children}</div>;
}
