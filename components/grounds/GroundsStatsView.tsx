"use client";

/* eslint-disable @next/next/no-img-element */
import * as React from "react";
import Link from "next/link";
import { Ground } from "@/types";
import {
  buildClubsLeaderboard,
  buildCompetitionsLeaderboard,
  buildCountriesLeaderboard,
  buildStadiumsLeaderboard,
  getAvailableCountries,
} from "@/lib/data/stats";
import { getCountryDisplayName } from "@/lib/data/countries";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { PageHero } from "@/components/hero/PageHero";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { EmptyState } from "@/components/ui/EmptyState";
import { StadiumIcon, ClubBadgeIcon } from "@/components/ui/Icons";
import {
  ArrowLeft,
  Filter,
  Flag,
  RotateCcw,
  Shield,
  Trophy,
} from "lucide-react";

export type GroundsStatType = "stadiums" | "countries" | "competitions" | "clubs";

interface ColumnDef<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  gridTrack: string;
  render: (row: T, rank: number) => React.ReactNode;
}

function RankBadge({ rank }: { rank: number }) {
  const isTop3 = rank <= 3;
  return (
    <span
      className={`inline-flex items-center justify-center w-7 h-7 rounded-lg font-mono text-xs font-bold shrink-0 ${
        rank === 1
          ? "bg-accent text-white shadow-xs"
          : isTop3
          ? "bg-accent-soft text-accent border border-accent/25"
          : "bg-surface-2 text-text-muted border border-border/60"
      }`}
    >
      {rank}
    </span>
  );
}

function ClubLogoThumb({ src, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = React.useState(false);

  if (!src || failed) {
    return (
      <span className="w-7 h-7 rounded-lg bg-surface-2 border border-border/60 flex items-center justify-center shrink-0 text-text-muted">
        <Shield className="w-3.5 h-3.5" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="w-7 h-7 rounded-lg object-contain bg-surface-2 border border-border/60 p-0.5 shrink-0"
    />
  );
}

function LeaderboardTable<T>({
  rows,
  rowKey,
  columns,
  mobileRender,
  emptyIcon,
  emptyMessage,
  onClearFilter,
  clearFilterLabel,
}: {
  rows: T[];
  rowKey: (row: T) => string;
  columns: ColumnDef<T>[];
  mobileRender?: (row: T, rank: number) => React.ReactNode;
  emptyIcon: React.ReactNode;
  emptyMessage: string;
  onClearFilter?: () => void;
  clearFilterLabel: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-2xl shadow-card">
        <EmptyState
          icon={emptyIcon}
          message={emptyMessage}
          action={
            onClearFilter ? (
              <button
                type="button"
                onClick={onClearFilter}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-azg text-white text-xs font-semibold hover:bg-azg-hover transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{clearFilterLabel}</span>
              </button>
            ) : undefined
          }
        />
      </div>
    );
  }

  const gridTemplateColumns = columns.map((c) => c.gridTrack).join(" ");

  return (
    <div className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden">
      {/* Desktop / Tablet Header */}
      <div
        className={`${mobileRender ? "hidden md:grid" : "grid"} items-center gap-3 px-4 sm:px-6 py-3 bg-surface-2/70 border-b border-border font-mono text-[11px] uppercase tracking-wider text-text-muted`}
        style={{ gridTemplateColumns }}
      >
        {columns.map((col) => (
          <span
            key={col.key}
            className={col.align === "right" ? "text-right" : ""}
          >
            {col.header}
          </span>
        ))}
      </div>

      {/* Rows */}
      <ul className="divide-y divide-border/70">
        {rows.map((row, idx) => {
          const rank = idx + 1;
          return (
            <li
              key={rowKey(row)}
              className="px-4 sm:px-6 py-3.5 hover:bg-surface-2/40 transition-colors"
            >
              <div
                className={`${mobileRender ? "hidden md:grid" : "grid"} items-center gap-3`}
                style={{ gridTemplateColumns }}
              >
                {columns.map((col) => (
                  <div
                    key={col.key}
                    className={`min-w-0 ${col.align === "right" ? "text-right" : ""}`}
                  >
                    {col.render(row, rank)}
                  </div>
                ))}
              </div>

              {mobileRender && (
                <div className="md:hidden">{mobileRender(row, rank)}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export interface GroundsStatsViewProps {
  stat: GroundsStatType;
  grounds: Ground[];
}

export function GroundsStatsView({ stat, grounds }: GroundsStatsViewProps) {
  const { t, lang } = useTranslation();
  const [selectedCountry, setSelectedCountry] = React.useState("");

  const supportsCountryFilter = stat !== "countries";

  const availableCountries = React.useMemo(
    () => (supportsCountryFilter ? getAvailableCountries(grounds, lang) : []),
    [grounds, lang, supportsCountryFilter]
  );

  const filteredGrounds = React.useMemo(() => {
    if (!supportsCountryFilter || !selectedCountry) return grounds;
    return grounds.filter(
      (g) => g.country.toLowerCase() === selectedCountry.toLowerCase()
    );
  }, [grounds, selectedCountry, supportsCountryFilter]);

  const tabs: Array<{
    key: GroundsStatType;
    href: string;
    label: string;
    icon: React.ReactNode;
  }> = [
    {
      key: "stadiums",
      href: "/grounds/stats/stadiums",
      label: t.grounds.statGrounds,
      icon: <StadiumIcon className="w-4 h-4" />,
    },
    {
      key: "countries",
      href: "/grounds/stats/countries",
      label: t.grounds.statCountries,
      icon: <Flag className="w-4 h-4" />,
    },
    {
      key: "competitions",
      href: "/grounds/stats/competitions",
      label: t.grounds.statCompetitions,
      icon: <Trophy className="w-4 h-4" />,
    },
    {
      key: "clubs",
      href: "/grounds/stats/clubs",
      label: t.grounds.statClubs,
      icon: <ClubBadgeIcon className="w-4 h-4" />,
    },
  ];

  const meta = {
    stadiums: {
      title: t.stats.stadiumsPage.title,
      subtitle: t.stats.stadiumsPage.subtitle,
      empty: t.stats.stadiumsPage.empty,
      icon: <StadiumIcon className="w-8 h-8" />,
    },
    countries: {
      title: t.stats.countriesPage.title,
      subtitle: t.stats.countriesPage.subtitle,
      empty: t.stats.countriesPage.empty,
      icon: <Flag className="w-8 h-8" />,
    },
    competitions: {
      title: t.stats.competitionsPage.title,
      subtitle: t.stats.competitionsPage.subtitle,
      empty: t.stats.competitionsPage.empty,
      icon: <Trophy className="w-8 h-8" />,
    },
    clubs: {
      title: t.stats.clubsPage.title,
      subtitle: t.stats.clubsPage.subtitle,
      empty: t.stats.clubsPage.empty,
      icon: <ClubBadgeIcon className="w-8 h-8" />,
    },
  }[stat];

  const stadiumsAll = React.useMemo(
    () => (stat === "stadiums" ? buildStadiumsLeaderboard(grounds) : []),
    [grounds, stat]
  );
  const stadiumsRows = React.useMemo(
    () => (stat === "stadiums" ? buildStadiumsLeaderboard(filteredGrounds) : []),
    [filteredGrounds, stat]
  );

  const countriesRows = React.useMemo(
    () => (stat === "countries" ? buildCountriesLeaderboard(grounds) : []),
    [grounds, stat]
  );

  const competitionsAll = React.useMemo(
    () => (stat === "competitions" ? buildCompetitionsLeaderboard(grounds) : []),
    [grounds, stat]
  );
  const competitionsRows = React.useMemo(
    () =>
      stat === "competitions"
        ? buildCompetitionsLeaderboard(filteredGrounds)
        : [],
    [filteredGrounds, stat]
  );

  const clubsAll = React.useMemo(
    () => (stat === "clubs" ? buildClubsLeaderboard(grounds) : []),
    [grounds, stat]
  );
  const clubsRows = React.useMemo(
    () => (stat === "clubs" ? buildClubsLeaderboard(filteredGrounds) : []),
    [filteredGrounds, stat]
  );

  const counts = {
    stadiums: { shown: stadiumsRows.length, total: stadiumsAll.length },
    countries: { shown: countriesRows.length, total: countriesRows.length },
    competitions: { shown: competitionsRows.length, total: competitionsAll.length },
    clubs: { shown: clubsRows.length, total: clubsAll.length },
  }[stat];

  const clearFilter = selectedCountry ? () => setSelectedCountry("") : undefined;

  return (
    <div className="min-h-screen pb-16">
      <PageHero
        eyebrow={t.stats.eyebrow}
        title={meta.title}
        description={meta.subtitle}
      />

      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 pt-6 sm:pt-8 space-y-6">
        {/* Back link & Grounds Stats Tabs */}
        <div className="flex flex-col gap-4 border-b border-border pb-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/grounds"
              className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-text-muted hover:text-accent transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.stats.backToGrounds}</span>
            </Link>

            <span className="font-mono text-xs text-text-muted">
              {t.stats.showingResults
                .replace("{shown}", String(counts.shown))
                .replace("{total}", String(counts.total))}
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
            {tabs.map((tab) => {
              const isActive = tab.key === stat;
              return (
                <Link
                  key={tab.key}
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

        {/* Country Filter (only on Stadiums, Competitions, Clubs) */}
        {supportsCountryFilter && (
          <div className="flex flex-wrap items-center justify-between gap-3 bg-surface border border-border rounded-2xl p-3.5 sm:p-4 shadow-card">
            <div className="flex items-center gap-2.5 flex-wrap">
              <label
                htmlFor="grounds-stats-country-filter"
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-text-muted"
              >
                <Filter className="w-3.5 h-3.5 text-azg" />
                <span>{t.stats.filterByCountry}:</span>
              </label>

              <select
                id="grounds-stats-country-filter"
                value={selectedCountry}
                onChange={(e) => setSelectedCountry(e.target.value)}
                className="bg-surface-2 border border-border rounded-xl px-3.5 py-2 text-sm text-text font-inter focus:outline-none focus:ring-2 focus:ring-accent min-w-[200px]"
              >
                <option value="">{t.stats.allCountries}</option>
                {availableCountries.map((country) => (
                  <option key={country} value={country}>
                    {getCountryDisplayName(country, lang)}
                  </option>
                ))}
              </select>
            </div>

            {selectedCountry && (
              <button
                type="button"
                onClick={() => setSelectedCountry("")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-accent hover:bg-accent-soft transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.stats.clearFilter}</span>
              </button>
            )}
          </div>
        )}

        {/* Active Leaderboard */}
        {stat === "stadiums" && (
          <LeaderboardTable
            rows={stadiumsRows}
            rowKey={(r) => r.key}
            emptyIcon={meta.icon}
            emptyMessage={meta.empty}
            onClearFilter={clearFilter}
            clearFilterLabel={t.stats.clearFilter}
            columns={[
              {
                key: "rank",
                header: t.stats.rank,
                gridTrack: "56px",
                render: (_r, rank) => <RankBadge rank={rank} />,
              },
              {
                key: "stadium",
                header: t.stats.stadiumCol,
                gridTrack: "1.3fr",
                render: (r) => (
                  <div className="flex items-center gap-3 min-w-0">
                    {r.photo && (
                      <img
                        src={r.photo}
                        alt={r.name}
                        loading="lazy"
                        decoding="async"
                        className="w-10 h-7 rounded-md object-cover border border-border/60 shrink-0"
                      />
                    )}
                    <Link
                      href={`/grounds/${r.latestGroundId}`}
                      className="font-inter font-semibold text-sm text-text hover:text-accent transition-colors truncate"
                    >
                      {r.name}
                    </Link>
                  </div>
                ),
              },
              {
                key: "club",
                header: t.stats.clubCol,
                gridTrack: "1fr",
                render: (r) => (
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ClubLogoThumb src={r.clubLogo} alt={r.club || r.name} />
                    <span className="font-inter text-sm text-text-muted truncate">
                      {r.club || "—"}
                    </span>
                  </div>
                ),
              },
              {
                key: "country",
                header: t.stats.countryCol,
                gridTrack: "150px",
                render: (r) => (
                  <div className="flex items-center gap-2 min-w-0">
                    <CountryFlag
                      countryName={r.country}
                      customFlagUrl={r.countryFlag}
                      className="w-5 h-3.5 object-cover rounded-[2px] border border-border/60 shrink-0"
                    />
                    <span className="font-inter text-xs text-text-muted truncate">
                      {getCountryDisplayName(r.country, lang)}
                    </span>
                  </div>
                ),
              },
              {
                key: "visits",
                header: t.stats.visitsCol,
                align: "right",
                gridTrack: "84px",
                render: (r) => (
                  <span className="font-bebas text-2xl sm:text-3xl text-text leading-none tabular-nums">
                    {r.visits}
                  </span>
                ),
              },
            ]}
            mobileRender={(r, rank) => (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <RankBadge rank={rank} />
                  <div className="min-w-0">
                    <Link
                      href={`/grounds/${r.latestGroundId}`}
                      className="font-inter font-semibold text-sm text-text hover:text-accent transition-colors block truncate"
                    >
                      {r.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-1 text-xs text-text-muted">
                      <ClubLogoThumb src={r.clubLogo} alt={r.club || r.name} />
                      <span className="truncate">{r.club || "—"}</span>
                      <CountryFlag
                        countryName={r.country}
                        customFlagUrl={r.countryFlag}
                        className="w-4 h-3 object-cover rounded-[2px] border border-border/60 shrink-0"
                      />
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bebas text-2xl text-text leading-none tabular-nums">
                    {r.visits}
                  </div>
                  <div className="font-mono text-[10px] uppercase text-text-muted mt-0.5">
                    {t.stats.visitsCol}
                  </div>
                </div>
              </div>
            )}
          />
        )}

        {stat === "countries" && (
          <LeaderboardTable
            rows={countriesRows}
            rowKey={(r) => r.country}
            emptyIcon={meta.icon}
            emptyMessage={meta.empty}
            clearFilterLabel={t.stats.clearFilter}
            columns={[
              {
                key: "rank",
                header: t.stats.rank,
                gridTrack: "56px",
                render: (_r, rank) => <RankBadge rank={rank} />,
              },
              {
                key: "country",
                header: t.stats.countryCol,
                gridTrack: "1fr",
                render: (r) => (
                  <div className="flex items-center gap-3 min-w-0">
                    <CountryFlag
                      countryName={r.country}
                      customFlagUrl={r.countryFlag}
                      className="w-6 h-4 object-cover rounded-[3px] shadow-xs border border-border/60 shrink-0"
                    />
                    <span className="font-inter font-semibold text-sm sm:text-base text-text">
                      {getCountryDisplayName(r.country, lang)}
                    </span>
                  </div>
                ),
              },
              {
                key: "visits",
                header: t.stats.stadiumVisitsCol,
                align: "right",
                gridTrack: "140px",
                render: (r) => (
                  <span className="font-bebas text-2xl sm:text-3xl text-text leading-none tabular-nums">
                    {r.visits}
                  </span>
                ),
              },
            ]}
            mobileRender={(r, rank) => (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <RankBadge rank={rank} />
                  <CountryFlag
                    countryName={r.country}
                    customFlagUrl={r.countryFlag}
                    className="w-6 h-4 object-cover rounded-[3px] shadow-xs border border-border/60 shrink-0"
                  />
                  <span className="font-inter font-semibold text-sm text-text leading-snug">
                    {getCountryDisplayName(r.country, lang)}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bebas text-2xl text-text leading-none tabular-nums">
                    {r.visits}
                  </div>
                  <div className="font-mono text-[10px] uppercase text-text-muted mt-0.5">
                    {t.stats.visitsCol}
                  </div>
                </div>
              </div>
            )}
          />
        )}

        {stat === "competitions" && (
          <LeaderboardTable
            rows={competitionsRows}
            rowKey={(r) => r.key}
            emptyIcon={meta.icon}
            emptyMessage={meta.empty}
            onClearFilter={clearFilter}
            clearFilterLabel={t.stats.clearFilter}
            columns={[
              {
                key: "rank",
                header: t.stats.rank,
                gridTrack: "56px",
                render: (_r, rank) => <RankBadge rank={rank} />,
              },
              {
                key: "competition",
                header: t.stats.competitionCol,
                gridTrack: "1fr",
                render: (r) => (
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-accent-soft flex items-center justify-center text-accent shrink-0">
                      <Trophy className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-inter font-semibold text-sm sm:text-base text-text">
                      {r.competition}
                    </span>
                  </div>
                ),
              },
              {
                key: "visits",
                header: t.stats.visitsCol,
                align: "right",
                gridTrack: "96px",
                render: (r) => (
                  <span className="font-bebas text-2xl sm:text-3xl text-text leading-none tabular-nums">
                    {r.visits}
                  </span>
                ),
              },
            ]}
            mobileRender={(r, rank) => (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <RankBadge rank={rank} />
                  <span className="w-7 h-7 rounded-lg bg-accent-soft flex items-center justify-center text-accent shrink-0">
                    <Trophy className="w-3.5 h-3.5" />
                  </span>
                  <span className="font-inter font-semibold text-sm text-text leading-snug">
                    {r.competition}
                  </span>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bebas text-2xl text-text leading-none tabular-nums">
                    {r.visits}
                  </div>
                  <div className="font-mono text-[10px] uppercase text-text-muted mt-0.5">
                    {t.stats.visitsCol}
                  </div>
                </div>
              </div>
            )}
          />
        )}

        {stat === "clubs" && (
          <LeaderboardTable
            rows={clubsRows}
            rowKey={(r) => r.key}
            emptyIcon={meta.icon}
            emptyMessage={meta.empty}
            onClearFilter={clearFilter}
            clearFilterLabel={t.stats.clearFilter}
            columns={[
              {
                key: "rank",
                header: t.stats.rank,
                gridTrack: "56px",
                render: (_r, rank) => <RankBadge rank={rank} />,
              },
              {
                key: "club",
                header: t.stats.clubCol,
                gridTrack: "1.4fr",
                render: (r) => (
                  <div className="flex items-center gap-3 min-w-0">
                    <ClubLogoThumb src={r.clubLogo} alt={r.club} />
                    <span className="font-inter font-semibold text-sm sm:text-base text-text truncate">
                      {r.club}
                    </span>
                  </div>
                ),
              },
              {
                key: "country",
                header: t.stats.countryCol,
                gridTrack: "160px",
                render: (r) => (
                  <div className="flex items-center gap-2 min-w-0">
                    <CountryFlag
                      countryName={r.country}
                      customFlagUrl={r.countryFlag}
                      className="w-5 h-3.5 object-cover rounded-[2px] border border-border/60 shrink-0"
                    />
                    <span className="font-inter text-xs text-text-muted truncate">
                      {getCountryDisplayName(r.country, lang)}
                    </span>
                  </div>
                ),
              },
              {
                key: "visits",
                header: t.stats.visitsCol,
                align: "right",
                gridTrack: "84px",
                render: (r) => (
                  <span className="font-bebas text-2xl sm:text-3xl text-text leading-none tabular-nums">
                    {r.visits}
                  </span>
                ),
              },
            ]}
            mobileRender={(r, rank) => (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <RankBadge rank={rank} />
                  <ClubLogoThumb src={r.clubLogo} alt={r.club} />
                  <div className="min-w-0">
                    <div className="font-inter font-semibold text-sm text-text truncate">
                      {r.club}
                    </div>
                    <div className="flex items-center gap-1.5 mt-0.5 text-xs text-text-muted">
                      <CountryFlag
                        countryName={r.country}
                        customFlagUrl={r.countryFlag}
                        className="w-4 h-3 object-cover rounded-[2px] border border-border/60 shrink-0"
                      />
                      <span className="truncate">
                        {getCountryDisplayName(r.country, lang)}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-bebas text-2xl text-text leading-none tabular-nums">
                    {r.visits}
                  </div>
                  <div className="font-mono text-[10px] uppercase text-text-muted mt-0.5">
                    {t.stats.visitsCol}
                  </div>
                </div>
              </div>
            )}
          />
        )}
      </div>
    </div>
  );
}
