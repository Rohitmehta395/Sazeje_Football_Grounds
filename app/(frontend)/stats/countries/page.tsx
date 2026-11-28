import * as React from "react";
import type { Metadata } from "next";
import { getGrounds } from "@/lib/data";
import { CountriesLeaderboardView } from "@/components/stats/LeaderboardViews";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Countries Visited | SaZeJe Groundhopping",
  description: "Leaderboard of visited countries ranked by stadium visits.",
};

export default async function CountriesStatsPage() {
  const grounds = await getGrounds();
  return <CountriesLeaderboardView grounds={grounds} />;
}
