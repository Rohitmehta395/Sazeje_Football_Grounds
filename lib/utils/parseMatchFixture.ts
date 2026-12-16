export interface ParsedMatchFixture {
  homeTeam: string;
  awayTeam: string;
  score: string;
  fullText?: string;
}

/**
 * Parses a ground's matchInfo string (e.g. "Ajax - Feyenoord, 2-1") and optional awayClub
 * into structured homeTeam, awayTeam, and score fields.
 */
export function parseMatchFixture(
  matchInfo?: string,
  club?: string,
  awayClub?: string
): ParsedMatchFixture | null {
  if (!matchInfo && !awayClub) return null;

  const parts = (matchInfo || "").split(",");
  const fixture = parts[0]?.trim() || matchInfo || "";
  const score = parts[1]?.trim() || "";

  // Split teams by "—", "–", or "-"
  const teams = fixture.split(/[—–-]/).map((t) => t.trim());
  const homeTeam = teams[0] || club || fixture;
  const awayTeam = teams[1] || awayClub || "";

  return {
    homeTeam,
    awayTeam,
    score,
    fullText: matchInfo,
  };
}
