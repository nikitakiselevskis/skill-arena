import { describe, expect, it } from "vitest";
import { scoreAttemptSchema } from "@/lib/score-validation";

const attemptId = "11111111-1111-4111-8111-111111111111";

describe("scoreAttemptSchema", () => {
  it("accepts a consistent reaction attempt", () => {
    const result = scoreAttemptSchema.safeParse({
      gameId: "reaction",
      clientAttemptId: attemptId,
      score: 200,
      metadata: {
        rounds: [180, 220, null, 200, 200],
        validRounds: 4,
        bestRound: 180,
      },
    });
    expect(result.success).toBe(true);
  });

  it("rejects inconsistent reaction averages", () => {
    const result = scoreAttemptSchema.safeParse({
      gameId: "reaction",
      clientAttemptId: attemptId,
      score: 100,
      metadata: {
        rounds: [180, 220, 200, 200, 200],
        validRounds: 5,
        bestRound: 180,
      },
    });
    expect(result.success).toBe(false);
  });

  it("accepts a consistent multi reaction attempt", () => {
    const times = Array.from({ length: 10 }, () => 200);
    const result = scoreAttemptSchema.safeParse({
      gameId: "multi_reaction",
      clientAttemptId: attemptId,
      score: 200,
      metadata: {
        times,
        fastest: 200,
        slowest: 200,
        falseStarts: 1,
        completedRounds: 10,
      },
    });
    expect(result.success).toBe(true);
  });

  it("accepts a consistent simon attempt", () => {
    const result = scoreAttemptSchema.safeParse({
      gameId: "simon",
      clientAttemptId: attemptId,
      score: 4,
      metadata: {
        highestLevel: 4,
        totalCorrectInputs: 10,
        durationMs: 12000,
      },
    });
    expect(result.success).toBe(true);
  });

  it("rejects simon input counts below the triangular minimum", () => {
    const result = scoreAttemptSchema.safeParse({
      gameId: "simon",
      clientAttemptId: attemptId,
      score: 4,
      metadata: {
        highestLevel: 4,
        totalCorrectInputs: 5,
        durationMs: 12000,
      },
    });
    expect(result.success).toBe(false);
  });

  it("accepts a consistent quick math attempt", () => {
    const result = scoreAttemptSchema.safeParse({
      gameId: "quick_math",
      clientAttemptId: attemptId,
      score: 12,
      metadata: {
        correct: 12,
        incorrect: 3,
        totalAnswered: 15,
        accuracy: 80,
        durationMs: 30000,
      },
    });
    expect(result.success).toBe(true);
  });
});
