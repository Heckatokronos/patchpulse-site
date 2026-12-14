import React from "react";
import { getPublicOverview } from "@/entities/bot/server";
import { detectServerLocale } from "@/shared/lib/i18n/server";
import { HomePage } from "@/views/home";

export const dynamic = "force-dynamic";

export default async function Page() {
  const locale = await detectServerLocale();
  const overview = await getPublicOverview(locale);
  return <HomePage overview={overview} />;
}
