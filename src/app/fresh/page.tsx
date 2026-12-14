import React from "react";
import { getPublicOverview } from "@/entities/bot/server";
import { detectServerLocale } from "@/shared/lib/i18n/server";
import { FreshApronPage } from "@/views/fresh-apron";

export const dynamic = "force-dynamic";

export default async function FreshPage() {
  const locale = await detectServerLocale();
  const overview = await getPublicOverview(locale);
  return <FreshApronPage initialOverview={overview} />;
}
