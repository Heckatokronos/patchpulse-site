import React from "react";
import { getPublicOverview } from "@/entities/bot/server";
import { HomePage } from "@/views/home";

export const dynamic = "force-dynamic";

export default async function Page() {
  const overview = await getPublicOverview();
  return <HomePage overview={overview} />;
}
