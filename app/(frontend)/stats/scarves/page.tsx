import * as React from "react";
import type { Metadata } from "next";
import { getScarves } from "@/lib/data";
import { ScarvesLeaderboardView } from "@/components/stats/LeaderboardViews";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Scarves Collected | SaZeJe Groundhopping",
  description: "Leaderboard of collected scarves grouped by club.",
};

export default async function ScarvesStatsPage() {
  const scarves = await getScarves();
  return <ScarvesLeaderboardView scarves={scarves} />;
}
