import { describe, expect, it } from "vitest";
import {
  formatScore,
  formatScoreDelta,
  improvementDelta,
  isRankingPeriod,
  resolveGameId,
} from "@/lib/leaderboard";

describe("formatScore", () => {
  it("formats each game metric", () => {
    expect(formatScore("reaction", 187.4)).toBe("187 ms");
    expect(formatScore("multi_reaction", 210.2)).toBe("210 ms");
    expect(formatScore("aim", 12340)).toBe("12.34 s");
    expect(formatScore("timing", 92.36)).toBe("92.4%");
    expect(formatScore("simon", 12)).toBe("12 steps");
    expect(formatScore("quick_math", 18)).toBe("18 correct");
  });
});

describe("formatScoreDelta", () => {
  it("keeps signed deltas readable", () => {
    expect(formatScoreDelta("reaction", -12)).toBe("-12 ms");
    expect(formatScoreDelta("timing", 1.25)).toBe("+1.3%");
    expect(formatScoreDelta("simon", 2)).toBe("+2 steps");
  });
});

describe("improvementDelta", () => {
  it("treats lower scores as better for reaction games", () => {
    expect(improvementDelta("reaction", 180, 200)).toBe(20);
    expect(improvementDelta("aim", 11000, 10000)).toBe(-1000);
  });

  it("treats higher scores as better for scoring games", () => {
    expect(improvementDelta("timing", 95, 90)).toBe(5);
    expect(improvementDelta("simon", 8, 10)).toBe(-2);
  });
});

describe("resolveGameId", () => {
  it("accepts ids and URL slugs", () => {
    expect(resolveGameId("reaction")).toBe("reaction");
    expect(resolveGameId("multi-reaction")).toBe("multi_reaction");
    expect(resolveGameId("quick-math")).toBe("quick_math");
    expect(resolveGameId("unknown")).toBeNull();
  });
});

describe("isRankingPeriod", () => {
  it("validates period query values", () => {
    expect(isRankingPeriod("daily")).toBe(true);
    expect(isRankingPeriod("weekly")).toBe(true);
    expect(isRankingPeriod("all")).toBe(true);
    expect(isRankingPeriod("month")).toBe(false);
  });
});
