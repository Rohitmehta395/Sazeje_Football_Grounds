import * as React from "react";
import type { Metadata } from "next";
import { getGrounds } from "@/lib/data";
import { StadiumsLeaderboardView } from "@/components/stats/LeaderboardViews";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Stadiums Visited | SaZeJe Groundhopping",
  description: "Leaderboard of visited stadiums and clubs ranked by visit count.",
};

export default async function StadiumsStatsPage() {
  const grounds = await getGrounds();
  return <StadiumsLeaderboardView grounds={grounds} />;
}
