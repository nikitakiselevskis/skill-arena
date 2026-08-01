import { describe, expect, it } from "vitest";
import { gameHref, gameIdFromSlug, leaderboardHref, scoreDirection } from "@/lib/data";

describe("game routing helpers", () => {
  it("maps ids to hyphenated routes", () => {
    expect(gameHref("multi_reaction")).toBe("/games/multi-reaction");
    expect(leaderboardHref("quick_math")).toBe("/leaderboard/quick-math");
  });

  it("resolves slugs back to ids", () => {
    expect(gameIdFromSlug("multi-reaction")).toBe("multi_reaction");
    expect(gameIdFromSlug("missing")).toBeNull();
  });

  it("exposes score direction per game", () => {
    expect(scoreDirection("reaction")).toBe("lower");
    expect(scoreDirection("simon")).toBe("higher");
  });
});
