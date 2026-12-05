import { Goal, Ground, Scarf } from "@/types";
import { getCountryDisplayName } from "./countries";

export interface CountryLeaderboardEntry {
  country: string;
  countryFlag?: string;
  visits: number;
}

export interface StadiumLeaderboardEntry {
  key: string;
  name: string;
  club: string;
  clubLogo?: string;
  country: string;
  countryFlag?: string;
  photo?: string;
  visits: number;
  latestGroundId: string;
}

export interface ClubLeaderboardEntry {
  key: string;
  club: string;
  clubLogo?: string;
  country: string;
  countryFlag?: string;
  visits: number;
}

export interface CompetitionLeaderboardEntry {
  key: string;
  competition: string;
  visits: number;
}

export interface ScarfLeaderboardEntry {
  key: string;
  club: string;
  clubLogo?: string;
  country: string;
  countryFlag?: string;
  count: number;
}

export interface GoalLeaderboardEntry {
  goal: Goal;
  percentage: number;
  isCompleted: boolean;
}

/**
 * Normalize a grouping key consistently (trim + lowercase) while skipping empty values.
 */
function normalizeKey(value?: string): string {
  return value ? value.trim().toLowerCase() : "";
}

/**
 * Aggregate ground visits by country, sorted by visit count descending.
 */
export function buildCountriesLeaderboard(
  grounds: Ground[]
): CountryLeaderboardEntry[] {
  const map = new Map<string, CountryLeaderboardEntry>();

  for (const ground of grounds) {
    const rawCountry = ground.country?.trim();
    const key = normalizeKey(rawCountry);
    if (!key) continue;

    const existing = map.get(key);
    if (existing) {
      existing.visits += 1;
      if (!existing.countryFlag && ground.countryFlag) {
        existing.countryFlag = ground.countryFlag;
      }
    } else {
      map.set(key, {
        country: rawCountry,
        countryFlag: ground.countryFlag,
        visits: 1,
      });
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.visits - a.visits || a.country.localeCompare(b.country)
  );
}

/**
 * Aggregate ground visits by stadium name, sorted by visit count descending.
 */
export function buildStadiumsLeaderboard(
  grounds: Ground[]
): StadiumLeaderboardEntry[] {
  const map = new Map<string, StadiumLeaderboardEntry>();

  for (const ground of grounds) {
    const rawName = ground.name?.trim();
    const key = normalizeKey(rawName);
    if (!key) continue;

    const resolvedLogo = ground.homeTeamLogo || ground.clubLogo;
    const existing = map.get(key);

    if (existing) {
      existing.visits += 1;
      if (!existing.club && ground.club?.trim()) {
        existing.club = ground.club.trim();
      }
      if (!existing.clubLogo && resolvedLogo) {
        existing.clubLogo = resolvedLogo;
      }
      if (!existing.countryFlag && ground.countryFlag) {
        existing.countryFlag = ground.countryFlag;
      }
      if (!existing.photo && ground.photo) {
        existing.photo = ground.photo;
      }
    } else {
      map.set(key, {
        key,
        name: rawName,
        club: ground.club?.trim() || "",
        clubLogo: resolvedLogo,
        country: ground.country?.trim() || "",
        countryFlag: ground.countryFlag,
        photo: ground.photo || undefined,
        visits: 1,
        latestGroundId: ground.id,
      });
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.visits - a.visits || a.name.localeCompare(b.name)
  );
}

/**
 * Aggregate ground visits by home club, sorted by visit count descending.
 * Entries without a club name are omitted to avoid misleading rows.
 */
export function buildClubsLeaderboard(
  grounds: Ground[]
): ClubLeaderboardEntry[] {
  const map = new Map<string, ClubLeaderboardEntry>();

  for (const ground of grounds) {
    const rawClub = ground.club?.trim();
    const key = normalizeKey(rawClub);
    if (!key) continue;

    const resolvedLogo = ground.homeTeamLogo || ground.clubLogo;
    const existing = map.get(key);

    if (existing) {
      existing.visits += 1;
      if (!existing.clubLogo && resolvedLogo) {
        existing.clubLogo = resolvedLogo;
      }
      if (!existing.countryFlag && ground.countryFlag) {
        existing.countryFlag = ground.countryFlag;
      }
    } else {
      map.set(key, {
        key,
        club: rawClub,
        clubLogo: resolvedLogo,
        country: ground.country?.trim() || "",
        countryFlag: ground.countryFlag,
        visits: 1,
      });
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.visits - a.visits || a.club.localeCompare(b.club)
  );
}

/**
 * Aggregate ground visits by competition, sorted by visit count descending.
 */
export function buildCompetitionsLeaderboard(
  grounds: Ground[]
): CompetitionLeaderboardEntry[] {
  const map = new Map<string, CompetitionLeaderboardEntry>();

  for (const ground of grounds) {
    const rawComp = ground.competition?.trim();
    const key = normalizeKey(rawComp);
    if (!key) continue;

    const existing = map.get(key);
    if (existing) {
      existing.visits += 1;
    } else {
      map.set(key, {
        key,
        competition: rawComp,
        visits: 1,
      });
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.visits - a.visits || a.competition.localeCompare(b.competition)
  );
}

/**
 * Aggregate collected scarves by club, sorted by scarf count descending.
 */
export function buildScarvesLeaderboard(
  scarves: Scarf[]
): ScarfLeaderboardEntry[] {
  const map = new Map<string, ScarfLeaderboardEntry>();

  for (const scarf of scarves) {
    const rawClub = scarf.club?.trim();
    const key = normalizeKey(rawClub);
    if (!key) continue;

    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      if (!existing.clubLogo && scarf.clubLogo) {
        existing.clubLogo = scarf.clubLogo;
      }
    } else {
      map.set(key, {
        key,
        club: rawClub,
        clubLogo: scarf.clubLogo,
        country: scarf.country?.trim() || "",
        countryFlag: scarf.countryFlag,
        count: 1,
      });
    }
  }

  return Array.from(map.values()).sort(
    (a, b) => b.count - a.count || a.club.localeCompare(b.club)
  );
}

/**
 * Rank existing goals by completion progress descending without inventing new metrics.
 */
export function buildGoalsLeaderboard(goals: Goal[]): GoalLeaderboardEntry[] {
  return goals
    .map((goal) => {
      const percentage =
        goal.targetCount > 0
          ? Math.min(100, Math.round((goal.currentCount / goal.targetCount) * 100))
          : 0;
      const isCompleted = goal.status === "completed" || percentage >= 100;
      return {
        goal,
        percentage,
        isCompleted,
      };
    })
    .sort(
      (a, b) =>
        b.percentage - a.percentage ||
        b.goal.currentCount - a.goal.currentCount ||
        a.goal.number - b.goal.number
    );
}

/**
 * Extract unique sorted country names for the statistics country filter dropdown.
 */
export function getAvailableCountries(
  items: Array<{ country?: string }>,
  lang: "nl" | "en" = "nl"
): string[] {
  const seen = new Map<string, string>();
  for (const item of items) {
    const raw = item.country?.trim();
    const key = normalizeKey(raw);
    if (key && raw && !seen.has(key)) {
      seen.set(key, raw);
    }
  }
  return Array.from(seen.values()).sort((a, b) =>
    getCountryDisplayName(a, lang).localeCompare(getCountryDisplayName(b, lang))
  );
}
