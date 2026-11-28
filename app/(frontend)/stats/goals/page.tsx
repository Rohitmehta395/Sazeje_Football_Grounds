import * as React from "react";
import type { Metadata } from "next";
import { getGoals } from "@/lib/data";
import { GoalsLeaderboardView } from "@/components/stats/LeaderboardViews";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Active Goals | SaZeJe Groundhopping",
  description: "Overview of active and completed groundhopping goals.",
};

export default async function GoalsStatsPage() {
  const goals = await getGoals();
  return <GoalsLeaderboardView goals={goals} />;
}
