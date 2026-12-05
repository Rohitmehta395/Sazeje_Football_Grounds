import * as React from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGrounds } from "@/lib/data";
import {
  GroundsStatsView,
  GroundsStatType,
} from "@/components/grounds/GroundsStatsView";

export const revalidate = 60;

const VALID_STATS: GroundsStatType[] = [
  "stadiums",
  "countries",
  "competitions",
  "clubs",
];

const METADATA_TITLES: Record<GroundsStatType, string> = {
  stadiums: "Stadiums Visited | Grounds Statistics | SaZeJe Groundhopping",
  countries: "Countries Visited | Grounds Statistics | SaZeJe Groundhopping",
  competitions: "Competitions | Grounds Statistics | SaZeJe Groundhopping",
  clubs: "Clubs Visited | Grounds Statistics | SaZeJe Groundhopping",
};

export function generateStaticParams() {
  return VALID_STATS.map((stat) => ({ stat }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ stat: string }>;
}): Promise<Metadata> {
  const { stat } = await params;
  if (!VALID_STATS.includes(stat as GroundsStatType)) {
    return { title: "Grounds Statistics | SaZeJe Groundhopping" };
  }
  return {
    title: METADATA_TITLES[stat as GroundsStatType],
  };
}

export default async function GroundsStatDetailPage({
  params,
}: {
  params: Promise<{ stat: string }>;
}) {
  const { stat } = await params;
  if (!VALID_STATS.includes(stat as GroundsStatType)) {
    notFound();
  }

  const grounds = await getGrounds();

  return (
    <GroundsStatsView key={stat} stat={stat as GroundsStatType} grounds={grounds} />
  );
}
