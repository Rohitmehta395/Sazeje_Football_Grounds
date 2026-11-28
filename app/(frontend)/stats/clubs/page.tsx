import * as React from "react";
import type { Metadata } from "next";
import { getGrounds } from "@/lib/data";
import { ClubsLeaderboardView } from "@/components/stats/LeaderboardViews";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Clubs Visited | SaZeJe Groundhopping",
  description: "Leaderboard of clubs aggregated from recorded stadium visits.",
};

export default async function ClubsStatsPage() {
  const grounds = await getGrounds();
  return <ClubsLeaderboardView grounds={grounds} />;
}
