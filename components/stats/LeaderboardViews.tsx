"use client";

/* eslint-disable @next/next/no-img-element */
import * as React from "react";
import Link from "next/link";
import { Goal, Ground, Scarf } from "@/types";
import {
  buildClubsLeaderboard,
  buildCountriesLeaderboard,
  buildGoalsLeaderboard,
  buildScarvesLeaderboard,
  buildStadiumsLeaderboard,
  getAvailableCountries,
} from "@/lib/data/stats";
import { getCountryDisplayName } from "@/lib/data/countries";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { CountryFlag } from "@/components/ui/CountryFlag";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatsShell } from "./StatsShell";
import {
  ArrowRight,
  CheckCircle2,
  Flag,
  RotateCcw,
  Shield,
  Target,
  Trophy,
} from "lucide-react";
import { FootballPitchIcon, ScarfIcon } from "@/components/ui/Icons";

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

function ClubLogoThumb({
  src,
  alt,
}: {
  src?: string;
  alt: string;
}) {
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

function ClearFilterAction({ onClear }: { onClear: () => void }) {
  const { t } = useTranslation();
  return (
    <button
      type="button"
      onClick={onClear}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-azg text-white text-xs font-semibold hover:bg-azg-hover transition-colors"
    >
      <RotateCcw className="w-3.5 h-3.5" />
      <span>{t.stats.clearFilter}</span>
    </button>
  );
}

/* ============================================================================
 * A1: Countries Visited Leaderboard
 * ========================================================================== */
export function CountriesLeaderboardView({ grounds }: { grounds: Ground[] }) {
  const { t, lang } = useTranslation();
  const rows = React.useMemo(() => buildCountriesLeaderboard(grounds), [grounds]);

  return (
    <StatsShell
      title={t.stats.countriesPage.title}
      subtitle={t.stats.countriesPage.subtitle}
      shownCount={rows.length}
      totalCount={rows.length}
    >
      {rows.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl shadow-card">
          <EmptyState
            icon={<Flag className="w-8 h-8" />}
            message={t.stats.countriesPage.empty}
          />
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="grid grid-cols-[44px_1fr_auto] sm:grid-cols-[64px_1fr_120px] items-center gap-2 px-4 sm:px-6 py-3 bg-surface-2/70 border-b border-border font-mono text-[11px] uppercase tracking-wider text-text-muted">
            <span>{t.stats.rank}</span>
            <span>{t.stats.countryCol}</span>
            <span className="text-right">{t.stats.visitsCol}</span>
          </div>

          <ul className="divide-y divide-border/70">
            {rows.map((row, idx) => (
              <li
                key={row.country}
                className="grid grid-cols-[44px_1fr_auto] sm:grid-cols-[64px_1fr_120px] items-center gap-2 px-4 sm:px-6 py-3.5 hover:bg-surface-2/40 transition-colors"
              >
                <div>
                  <RankBadge rank={idx + 1} />
                </div>
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <CountryFlag
                    countryName={row.country}
                    customFlagUrl={row.countryFlag}
                    className="w-6 h-4 object-cover rounded-[3px] shadow-xs border border-border/60 shrink-0"
                  />
                  <span className="font-inter font-semibold text-sm sm:text-base text-text leading-snug">
                    {getCountryDisplayName(row.country, lang)}
                  </span>
                </div>
                <div className="text-right font-bebas text-2xl sm:text-3xl text-text leading-none tabular-nums">
                  {row.visits}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </StatsShell>
  );
}

/* ============================================================================
 * A2: Stadiums Visited Leaderboard
 * ========================================================================== */
export function StadiumsLeaderboardView({ grounds }: { grounds: Ground[] }) {
  const { t, lang } = useTranslation();
  const [selectedCountry, setSelectedCountry] = React.useState("");

  const availableCountries = React.useMemo(
    () => getAvailableCountries(grounds, lang),
    [grounds, lang]
  );

  const allRows = React.useMemo(
    () => buildStadiumsLeaderboard(grounds),
    [grounds]
  );

  const filteredRows = React.useMemo(() => {
    if (!selectedCountry) return allRows;
    return allRows.filter(
      (r) => r.country.toLowerCase() === selectedCountry.toLowerCase()
    );
  }, [allRows, selectedCountry]);

  return (
    <StatsShell
      title={t.stats.stadiumsPage.title}
      subtitle={t.stats.stadiumsPage.subtitle}
      countries={availableCountries}
      selectedCountry={selectedCountry}
      onCountryChange={setSelectedCountry}
      shownCount={filteredRows.length}
      totalCount={allRows.length}
    >
      {filteredRows.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl shadow-card">
          <EmptyState
            icon={<FootballPitchIcon className="w-8 h-8" />}
            message={t.stats.stadiumsPage.empty}
            action={
              selectedCountry ? (
                <ClearFilterAction onClear={() => setSelectedCountry("")} />
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="hidden md:grid grid-cols-[64px_1.3fr_1fr_140px_96px] items-center px-6 py-3 bg-surface-2/70 border-b border-border font-mono text-[11px] uppercase tracking-wider text-text-muted">
            <span>{t.stats.rank}</span>
            <span>{t.stats.stadiumCol}</span>
            <span>{t.stats.clubCol}</span>
            <span>{t.stats.countryCol}</span>
            <span className="text-right">{t.stats.visitsCol}</span>
          </div>

          <ul className="divide-y divide-border/70">
            {filteredRows.map((row, idx) => (
              <li
                key={row.key}
                className="px-4 sm:px-6 py-3.5 hover:bg-surface-2/40 transition-colors"
              >
                {/* Desktop / Tablet */}
                <div className="hidden md:grid grid-cols-[64px_1.3fr_1fr_140px_96px] items-center gap-3">
                  <div>
                    <RankBadge rank={idx + 1} />
                  </div>
                  <div className="flex items-center gap-3 min-w-0">
                    {row.photo && (
                      <img
                        src={row.photo}
                        alt={row.name}
                        loading="lazy"
                        decoding="async"
                        className="w-10 h-7 rounded-md object-cover border border-border/60 shrink-0"
                      />
                    )}
                    <Link
                      href={`/grounds/${row.latestGroundId}`}
                      className="font-inter font-semibold text-sm text-text hover:text-accent transition-colors truncate"
                    >
                      {row.name}
                    </Link>
                  </div>
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ClubLogoThumb src={row.clubLogo} alt={row.club || row.name} />
                    <span className="font-inter text-sm text-text-muted truncate">
                      {row.club || "—"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <CountryFlag
                      countryName={row.country}
                      customFlagUrl={row.countryFlag}
                      className="w-4 h-3 object-cover rounded-[2px] border border-border/60 shrink-0"
                    />
                    <span className="font-inter text-xs text-text-muted truncate">
                      {getCountryDisplayName(row.country, lang)}
                    </span>
                  </div>
                  <div className="text-right font-bebas text-2xl sm:text-3xl text-text leading-none tabular-nums">
                    {row.visits}
                  </div>
                </div>

                {/* Mobile */}
                <div className="flex md:hidden items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <RankBadge rank={idx + 1} />
                    <div className="min-w-0">
                      <Link
                        href={`/grounds/${row.latestGroundId}`}
                        className="font-inter font-semibold text-sm text-text hover:text-accent transition-colors block truncate"
                      >
                        {row.name}
                      </Link>
                      <div className="flex items-center gap-2 mt-1 text-xs text-text-muted">
                        <ClubLogoThumb src={row.clubLogo} alt={row.club || row.name} />
                        <span className="truncate">{row.club || "—"}</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-bebas text-2xl text-text leading-none tabular-nums">
                      {row.visits}
                    </div>
                    <div className="font-mono text-[10px] uppercase text-text-muted mt-0.5">
                      {t.stats.visitsCol}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </StatsShell>
  );
}

/* ============================================================================
 * A3: Clubs Visited Leaderboard (from Grounds)
 * ========================================================================== */
export function ClubsLeaderboardView({ grounds }: { grounds: Ground[] }) {
  const { t, lang } = useTranslation();
  const [selectedCountry, setSelectedCountry] = React.useState("");

  const availableCountries = React.useMemo(
    () => getAvailableCountries(grounds, lang),
    [grounds, lang]
  );

  const allRows = React.useMemo(
    () => buildClubsLeaderboard(grounds),
    [grounds]
  );

  const filteredRows = React.useMemo(() => {
    if (!selectedCountry) return allRows;
    return allRows.filter(
      (r) => r.country.toLowerCase() === selectedCountry.toLowerCase()
    );
  }, [allRows, selectedCountry]);

  return (
    <StatsShell
      title={t.stats.clubsPage.title}
      subtitle={t.stats.clubsPage.subtitle}
      countries={availableCountries}
      selectedCountry={selectedCountry}
      onCountryChange={setSelectedCountry}
      shownCount={filteredRows.length}
      totalCount={allRows.length}
    >
      {filteredRows.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl shadow-card">
          <EmptyState
            icon={<Shield className="w-8 h-8" />}
            message={t.stats.clubsPage.empty}
            action={
              selectedCountry ? (
                <ClearFilterAction onClear={() => setSelectedCountry("")} />
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="grid grid-cols-[48px_1fr_80px] sm:grid-cols-[64px_1.4fr_160px_100px] items-center px-4 sm:px-6 py-3 bg-surface-2/70 border-b border-border font-mono text-[11px] uppercase tracking-wider text-text-muted">
            <span>{t.stats.rank}</span>
            <span>{t.stats.clubCol}</span>
            <span className="hidden sm:block">{t.stats.countryCol}</span>
            <span className="text-right">{t.stats.visitsCol}</span>
          </div>

          <ul className="divide-y divide-border/70">
            {filteredRows.map((row, idx) => (
              <li
                key={row.key}
                className="grid grid-cols-[48px_1fr_80px] sm:grid-cols-[64px_1.4fr_160px_100px] items-center px-4 sm:px-6 py-3.5 hover:bg-surface-2/40 transition-colors"
              >
                <div>
                  <RankBadge rank={idx + 1} />
                </div>
                <div className="flex items-center gap-3 min-w-0">
                  <ClubLogoThumb src={row.clubLogo} alt={row.club} />
                  <span className="font-inter font-semibold text-sm sm:text-base text-text truncate">
                    {row.club}
                  </span>
                </div>
                <div className="hidden sm:flex items-center gap-2 min-w-0">
                  <CountryFlag
                    countryName={row.country}
                    customFlagUrl={row.countryFlag}
                    className="w-4 h-3 object-cover rounded-[2px] border border-border/60 shrink-0"
                  />
                  <span className="font-inter text-xs text-text-muted truncate">
                    {getCountryDisplayName(row.country, lang)}
                  </span>
                </div>
                <div className="text-right font-bebas text-2xl sm:text-3xl text-text leading-none tabular-nums">
                  {row.visits}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </StatsShell>
  );
}

/* ============================================================================
 * Scarves Collected Leaderboard (grouped by Club)
 * ========================================================================== */
export function ScarvesLeaderboardView({ scarves }: { scarves: Scarf[] }) {
  const { t, lang } = useTranslation();
  const [selectedCountry, setSelectedCountry] = React.useState("");

  const availableCountries = React.useMemo(
    () => getAvailableCountries(scarves, lang),
    [scarves, lang]
  );

  const allRows = React.useMemo(
    () => buildScarvesLeaderboard(scarves),
    [scarves]
  );

  const filteredRows = React.useMemo(() => {
    if (!selectedCountry) return allRows;
    return allRows.filter(
      (r) => r.country.toLowerCase() === selectedCountry.toLowerCase()
    );
  }, [allRows, selectedCountry]);

  return (
    <StatsShell
      title={t.stats.scarvesPage.title}
      subtitle={t.stats.scarvesPage.subtitle}
      countries={availableCountries}
      selectedCountry={selectedCountry}
      onCountryChange={setSelectedCountry}
      shownCount={filteredRows.length}
      totalCount={allRows.length}
    >
      {filteredRows.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl shadow-card">
          <EmptyState
            icon={<ScarfIcon className="w-8 h-8" />}
            message={t.stats.scarvesPage.empty}
            action={
              selectedCountry ? (
                <ClearFilterAction onClear={() => setSelectedCountry("")} />
              ) : undefined
            }
          />
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="grid grid-cols-[48px_1fr_80px] sm:grid-cols-[64px_1.4fr_160px_100px] items-center px-4 sm:px-6 py-3 bg-surface-2/70 border-b border-border font-mono text-[11px] uppercase tracking-wider text-text-muted">
            <span>{t.stats.rank}</span>
            <span>{t.stats.clubCol}</span>
            <span className="hidden sm:block">{t.stats.countryCol}</span>
            <span className="text-right">{t.stats.scarvesCol}</span>
          </div>

          <ul className="divide-y divide-border/70">
            {filteredRows.map((row, idx) => (
              <li
                key={row.key}
                className="grid grid-cols-[48px_1fr_80px] sm:grid-cols-[64px_1.4fr_160px_100px] items-center px-4 sm:px-6 py-3.5 hover:bg-surface-2/40 transition-colors"
              >
                <div>
                  <RankBadge rank={idx + 1} />
                </div>
                <div className="flex items-center gap-3 min-w-0">
                  <ClubLogoThumb src={row.clubLogo} alt={row.club} />
                  <span className="font-inter font-semibold text-sm sm:text-base text-text truncate">
                    {row.club}
                  </span>
                </div>
                <div className="hidden sm:flex items-center gap-2 min-w-0">
                  <CountryFlag
                    countryName={row.country}
                    className="w-4 h-3 object-cover rounded-[2px] border border-border/60 shrink-0"
                  />
                  <span className="font-inter text-xs text-text-muted truncate">
                    {getCountryDisplayName(row.country, lang)}
                  </span>
                </div>
                <div className="text-right font-bebas text-2xl sm:text-3xl text-text leading-none tabular-nums">
                  {row.count}
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </StatsShell>
  );
}

/* ============================================================================
 * A4: Active Goals Leaderboard (no country filter — goals have no country field)
 * ========================================================================== */
export function GoalsLeaderboardView({ goals }: { goals: Goal[] }) {
  const { t, lang } = useTranslation();
  const rows = React.useMemo(() => buildGoalsLeaderboard(goals), [goals]);

  return (
    <StatsShell
      title={t.stats.goalsPage.title}
      subtitle={t.stats.goalsPage.subtitle}
      shownCount={rows.length}
      totalCount={rows.length}
    >
      {rows.length === 0 ? (
        <div className="bg-surface border border-border rounded-2xl shadow-card">
          <EmptyState
            icon={<Trophy className="w-8 h-8" />}
            message={t.stats.goalsPage.empty}
          />
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="hidden md:grid grid-cols-[64px_1.5fr_150px_180px_110px] items-center px-6 py-3 bg-surface-2/70 border-b border-border font-mono text-[11px] uppercase tracking-wider text-text-muted">
            <span>{t.stats.rank}</span>
            <span>{t.stats.goalCol}</span>
            <span>{t.stats.statusCol}</span>
            <span>{t.stats.progressCol}</span>
            <span className="text-right" />
          </div>

          <ul className="divide-y divide-border/70">
            {rows.map(({ goal, percentage, isCompleted }, idx) => {
              const title =
                lang === "en" && goal.titleEn ? goal.titleEn : goal.title;
              return (
                <li
                  key={goal.id}
                  className="px-4 sm:px-6 py-4 hover:bg-surface-2/40 transition-colors"
                >
                  <div className="flex flex-col md:grid md:grid-cols-[64px_1.5fr_150px_180px_110px] md:items-center gap-3">
                    <div className="flex items-center justify-between md:block">
                      <RankBadge rank={idx + 1} />
                      <span className="md:hidden font-mono text-xs text-text-muted">
                        {goal.currentCount} / {goal.targetCount} ({percentage}%)
                      </span>
                    </div>

                    <div className="min-w-0">
                      <Link
                        href={`/about/goals/${goal.id}`}
                        className="font-inter font-semibold text-sm sm:text-base text-text hover:text-accent transition-colors block truncate"
                      >
                        {title}
                      </Link>
                    </div>

                    <div>
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-accent/15 text-accent border border-accent/25">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>{t.about.statusCompleted}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono font-medium bg-surface-2 text-text-muted border border-border">
                          <Target className="w-3.5 h-3.5 text-azg" />
                          <span>{t.about.statusInProgress}</span>
                        </span>
                      )}
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-text-muted">
                          {goal.currentCount} / {goal.targetCount}
                        </span>
                        <span className="font-bold text-text">{percentage}%</span>
                      </div>
                      <div className="w-full bg-surface-2 h-2 rounded-full overflow-hidden border border-border/50">
                        <div
                          className="h-full bg-accent rounded-full transition-all duration-500"
                          style={{ width: `${isCompleted ? 100 : percentage}%` }}
                        />
                      </div>
                    </div>

                    <div className="md:text-right">
                      <Link
                        href={`/about/goals/${goal.id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-azg hover:text-accent transition-colors"
                      >
                        <span>{t.stats.goalsPage.viewGoal}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </StatsShell>
  );
}
