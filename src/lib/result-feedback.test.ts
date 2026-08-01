import { describe, expect, it } from "vitest";
import { consistencyMs, getResultFeedback } from "@/lib/result-feedback";

describe("getResultFeedback", () => {
  it("prioritizes personal bests", () => {
    expect(getResultFeedback({
      gameId: "reaction",
      score: 400,
      isNewPersonalBest: true,
    })).toEqual({ label: "NEW PERSONAL BEST", tone: "gold" });
  });

  it("awards incredible speed only for fast reactions", () => {
    expect(getResultFeedback({
      gameId: "reaction",
      score: 170,
      isNewPersonalBest: false,
    })?.label).toBe("Incredible Speed");

    expect(getResultFeedback({
      gameId: "reaction",
      score: 320,
      isNewPersonalBest: false,
    })).toBeNull();
  });

  it("requires perfect aim accuracy for Perfect Accuracy", () => {
    expect(getResultFeedback({
      gameId: "aim",
      score: 16000,
      isNewPersonalBest: false,
      metrics: { accuracy: 100, misses: 0 },
    })?.label).toBe("Perfect Accuracy");

    expect(getResultFeedback({
      gameId: "aim",
      score: 16000,
      isNewPersonalBest: false,
      metrics: { accuracy: 99, misses: 1 },
    })?.label).not.toBe("Perfect Accuracy");
  });

  it("requires high simon levels for Memory Master", () => {
    expect(getResultFeedback({
      gameId: "simon",
      score: 14,
      isNewPersonalBest: false,
    })?.label).toBe("Memory Master");

    expect(getResultFeedback({
      gameId: "simon",
      score: 5,
      isNewPersonalBest: false,
    })).toBeNull();
  });
});

describe("consistencyMs", () => {
  it("returns null for sparse samples", () => {
    expect(consistencyMs([200])).toBeNull();
  });

  it("measures spread across samples", () => {
    const value = consistencyMs([200, 200, 200, 200]);
    expect(value).toBe(0);
  });
});
