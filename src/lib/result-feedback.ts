import type { GameId } from "@/lib/data";

export type FeedbackTone = "gold" | "green" | "blue" | "neutral";

export type ResultFeedback = {
  label: string;
  tone: FeedbackTone;
};

export type ResultMetrics = {
  accuracy?: number;
  fastestMs?: number;
  level?: number;
  correct?: number;
  incorrect?: number;
  falseStarts?: number;
  validRounds?: number;
  totalRounds?: number;
  misses?: number;
  consistencyMs?: number;
  bestRound?: number;
};

/**
 * Honest emotional feedback derived only from real attempt data.
 * Returns at most one primary message; never invents achievements.
 */
export function getResultFeedback({
  gameId,
  score,
  isNewPersonalBest,
  metrics = {},
}: {
  gameId: GameId;
  score: number;
  isNewPersonalBest: boolean;
  metrics?: ResultMetrics;
}): ResultFeedback | null {
  if (isNewPersonalBest) {
    return { label: "NEW PERSONAL BEST", tone: "gold" };
  }

  switch (gameId) {
    case "reaction":
    case "multi_reaction": {
      if (Number.isFinite(score) && score > 0 && score <= 180) {
        return { label: "Incredible Speed", tone: "green" };
      }
      if (Number.isFinite(score) && score > 0 && score <= 230) {
        return { label: "Great Run", tone: "green" };
      }
      if (
        metrics.consistencyMs !== undefined
        && metrics.consistencyMs <= 25
        && (metrics.validRounds ?? 0) >= 4
      ) {
        return { label: "Excellent Precision", tone: "blue" };
      }
      return null;
    }
    case "aim": {
      if (metrics.accuracy !== undefined && metrics.accuracy >= 100 && (metrics.misses ?? 0) === 0) {
        return { label: "Perfect Accuracy", tone: "green" };
      }
      if (metrics.accuracy !== undefined && metrics.accuracy >= 95) {
        return { label: "Excellent Precision", tone: "blue" };
      }
      if (Number.isFinite(score) && score > 0 && score <= 14000) {
        return { label: "Great Run", tone: "green" };
      }
      return null;
    }
    case "timing": {
      if (score >= 96) return { label: "Excellent Precision", tone: "blue" };
      if (score >= 90) return { label: "Great Run", tone: "green" };
      return null;
    }
    case "simon": {
      if (score >= 14) return { label: "Memory Master", tone: "green" };
      if (score >= 9) return { label: "Great Run", tone: "green" };
      return null;
    }
    case "quick_math": {
      const total = (metrics.correct ?? 0) + (metrics.incorrect ?? 0);
      if (metrics.accuracy !== undefined && metrics.accuracy >= 100 && total >= 8) {
        return { label: "Perfect Accuracy", tone: "green" };
      }
      if (score >= 20) return { label: "Incredible Speed", tone: "green" };
      if (score >= 14) return { label: "Great Run", tone: "green" };
      return null;
    }
  }
}

export function consistencyMs(values: number[]) {
  if (values.length < 2) return null;
  const mean = values.reduce((sum, value) => sum + value, 0) / values.length;
  const variance = values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}
