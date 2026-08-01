import { gameIdFromSlug, gameIds, scoreDirection, type GameId } from "@/lib/data";

export type RankingPeriod = "daily" | "weekly" | "all";

export type LeaderboardRow = {
  position: number;
  userId: string;
  username: string;
  displayName: string;
  avatarKey: string;
  score: number;
  achievedAt: string;
  isCurrentUser: boolean;
};

export const gameLabels: Record<GameId, string> = {
  reaction: "Reaction",
  aim: "Aim",
  timing: "Timing",
  multi_reaction: "Multi Reaction",
  simon: "Simon Says",
  quick_math: "Quick Math",
};

export function formatScore(gameId: GameId, score: number) {
  switch (gameId) {
    case "reaction":
    case "multi_reaction":
      return `${Math.round(score)} ms`;
    case "aim":
      return `${(score / 1000).toFixed(2)} s`;
    case "timing":
      return `${score.toFixed(1)}%`;
    case "simon":
      return `${Math.round(score)} steps`;
    case "quick_math":
      return `${Math.round(score)} correct`;
  }
}

export function formatScoreDelta(gameId: GameId, delta: number) {
  const sign = delta >= 0 ? "+" : "";
  switch (gameId) {
    case "reaction":
    case "multi_reaction":
    case "aim":
      return `${sign}${Math.round(delta)} ms`;
    case "timing":
      return `${sign}${delta.toFixed(1)}%`;
    case "simon":
      return `${sign}${Math.round(delta)} steps`;
    case "quick_math":
      return `${sign}${Math.round(delta)} correct`;
  }
}

export function improvementDelta(
  gameId: GameId,
  newer: number,
  older: number,
) {
  return scoreDirection(gameId) === "higher" ? newer - older : older - newer;
}

export function resolveGameId(value: string | null | undefined): GameId | null {
  if (!value) return null;
  if ((gameIds as string[]).includes(value)) return value as GameId;
  return gameIdFromSlug(value);
}

export function isGameId(value: string | null | undefined): value is GameId {
  return resolveGameId(value) !== null;
}

export function isRankingPeriod(value: string | null): value is RankingPeriod {
  return value === "daily" || value === "weekly" || value === "all";
}
