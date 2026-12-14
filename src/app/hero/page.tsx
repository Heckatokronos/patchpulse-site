import React from "react";
import { getPublicOverview } from "@/entities/bot/server";
import { detectServerLocale } from "@/shared/lib/i18n/server";
import { HeroPosterPage } from "@/views/hero-poster";

export const dynamic = "force-dynamic";

export default async function HeroPage() {
  const locale = await detectServerLocale();
  const overview = await getPublicOverview(locale);
  return <HeroPosterPage initialOverview={overview} />;
}
