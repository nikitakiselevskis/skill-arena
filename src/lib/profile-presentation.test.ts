import { describe, expect, it } from "vitest";
import {
  bestGlobalRank,
  computeStreaks,
  resolveAchievements,
} from "@/lib/profile-presentation";

describe("computeStreaks", () => {
  it("returns zeros with no attempts", () => {
    expect(computeStreaks([])).toEqual({ current: 0, best: 0 });
  });

  it("counts consecutive UTC days", () => {
    const today = new Date();
    const day = (offset: number) => {
      const value = new Date(Date.UTC(
        today.getUTCFullYear(),
        today.getUTCMonth(),
        today.getUTCDate() - offset,
        12,
      ));
      return value.toISOString();
    };

    const summary = computeStreaks([
      { id: "1", gameId: "reaction", score: 200, createdAt: day(0) },
      { id: "2", gameId: "aim", score: 12000, createdAt: day(1) },
      { id: "3", gameId: "simon", score: 4, createdAt: day(2) },
      { id: "4", gameId: "timing", score: 90, createdAt: day(4) },
    ]);

    expect(summary.current).toBe(3);
    expect(summary.best).toBeGreaterThanOrEqual(3);
  });
});

describe("resolveAchievements", () => {
  it("unlocks first win and under 200 from real bests", () => {
    const achievements = resolveAchievements({
      bests: [{ gameId: "reaction", score: 188, achievedAt: new Date().toISOString() }],
      totalGames: 3,
      streaks: { current: 1, best: 1 },
    });
    expect(achievements.find((item) => item.id === "first_win")?.unlocked).toBe(true);
    expect(achievements.find((item) => item.id === "under_200")?.unlocked).toBe(true);
    expect(achievements.find((item) => item.id === "accuracy_95")?.unlocked).toBe(false);
  });
});

describe("bestGlobalRank", () => {
  it("picks the strongest rank number", () => {
    expect(bestGlobalRank({ reaction: 12, simon: 3, aim: 40 })).toBe(3);
    expect(bestGlobalRank({})).toBeNull();
  });
});
