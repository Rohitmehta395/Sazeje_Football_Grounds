"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PageHero } from "@/components/hero/PageHero";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { getCountryDisplayName } from "@/lib/data/countries";
import {
  ArrowLeft,
  Flag,
  Filter,
  RotateCcw,
  Shield,
  Trophy,
} from "lucide-react";
import { FootballPitchIcon, ScarfIcon } from "@/components/ui/Icons";

export interface StatsShellProps {
  title: string;
  subtitle: string;
  countries?: string[];
  selectedCountry?: string;
  onCountryChange?: (country: string) => void;
  shownCount: number;
  totalCount: number;
  children: React.ReactNode;
}

export function StatsShell({
  title,
  subtitle,
  countries,
  selectedCountry = "",
  onCountryChange,
  shownCount,
  totalCount,
  children,
}: StatsShellProps) {
  const pathname = usePathname();
  const { t, lang } = useTranslation();

  const tabs = [
    {
      href: "/stats/stadiums",
      label: t.stats.tabs.stadiums,
      icon: <FootballPitchIcon className="w-4 h-4" />,
    },
    {
      href: "/stats/countries",
      label: t.stats.tabs.countries,
      icon: <Flag className="w-4 h-4" />,
    },
    {
      href: "/stats/clubs",
      label: t.stats.tabs.clubs,
      icon: <Shield className="w-4 h-4" />,
    },
    {
      href: "/stats/goals",
      label: t.stats.tabs.goals,
      icon: <Trophy className="w-4 h-4" />,
    },
    {
      href: "/stats/scarves",
      label: t.stats.tabs.scarves,
      icon: <ScarfIcon className="w-4 h-4" />,
    },
  ];

  const hasCountryFilter = Boolean(countries && onCountryChange);
  const isFiltered = Boolean(hasCountryFilter && selectedCountry);

  return (
    <div className="min-h-screen pb-16">
      <PageHero
        eyebrow={t.stats.eyebrow}
        title={title}
        description={subtitle}
      />

      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* Back link & Category Tabs */}
        <div className="flex flex-col gap-4 border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-text-muted hover:text-accent transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.stats.backToDashboard}</span>
            </Link>

            <span className="font-mono text-xs text-text-muted">
              {t.stats.showingResults
                .replace("{shown}", String(shownCount))
                .replace("{total}", String(totalCount))}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {tabs.map((tab) => {
              const isActive = pathname === tab.href;
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-colors shrink-0 ${
                    isActive
                      ? "bg-azg text-white border-azg shadow-sm"
                      : "bg-surface text-text-muted border-border hover:text-text hover:border-azg/40"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Country Filter (only shown on statistics that have a country association) */}
        {hasCountryFilter && countries && onCountryChange && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-3.5 sm:p-4 shadow-card">
            <div className="flex items-center gap-2.5 flex-wrap">
              <label
                htmlFor="stats-country-filter"
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-text-muted"
              >
                <Filter className="w-3.5 h-3.5 text-azg" />
                <span>{t.stats.filterByCountry}:</span>
              </label>

              <select
                id="stats-country-filter"
                value={selectedCountry}
                onChange={(e) => onCountryChange(e.target.value)}
                className="bg-surface-2 border border-border rounded-xl px-3.5 py-2 text-sm text-text font-inter focus:outline-none focus:ring-2 focus:ring-accent min-w-[200px]"
              >
                <option value="">{t.stats.allCountries}</option>
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {getCountryDisplayName(country, lang)}
                  </option>
                ))}
              </select>
            </div>

            {isFiltered && (
              <button
                type="button"
                onClick={() => onCountryChange("")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-accent hover:bg-accent-soft transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.stats.clearFilter}</span>
              </button>
            )}
          </div>
        )}

        {/* Leaderboard Content */}
        {children}
      </div>
    </div>
  );
}
