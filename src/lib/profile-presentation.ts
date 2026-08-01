import { getGame, type GameId } from "@/lib/data";
import type { BestScore, RecentAttempt } from "@/lib/supabase/queries";

export type ProfileAchievementId =
  | "first_win"
  | "under_200"
  | "accuracy_95"
  | "streak_7"
  | "memory_expert";

export type ProfileAchievement = {
  id: ProfileAchievementId;
  label: string;
  description: string;
  icon: string;
  unlocked: boolean;
};

export type StreakSummary = {
  current: number;
  best: number;
};

function dayKey(date: Date) {
  return `${date.getUTCFullYear()}-${date.getUTCMonth()}-${date.getUTCDate()}`;
}

/** Derive streak stats from attempt timestamps only — no backend streak system. */
export function computeStreaks(attempts: RecentAttempt[]): StreakSummary {
  if (!attempts.length) return { current: 0, best: 0 };

  const uniqueDays = Array.from(
    new Set(attempts.map((attempt) => dayKey(new Date(attempt.createdAt)))),
  ).sort((a, b) => {
    const [ay, am, ad] = a.split("-").map(Number);
    const [by, bm, bd] = b.split("-").map(Number);
    return Date.UTC(by, bm, bd) - Date.UTC(ay, am, ad);
  });

  let best = 1;
  let run = 1;
  for (let index = 1; index < uniqueDays.length; index += 1) {
    const [y, m, d] = uniqueDays[index - 1].split("-").map(Number);
    const previous = Date.UTC(y, m, d);
    const [cy, cm, cd] = uniqueDays[index].split("-").map(Number);
    const current = Date.UTC(cy, cm, cd);
    const dayMs = 24 * 60 * 60 * 1000;
    if (previous - current === dayMs) {
      run += 1;
      best = Math.max(best, run);
    } else {
      run = 1;
    }
  }

  const newest = uniqueDays[0];
  const [ny, nm, nd] = newest.split("-").map(Number);
  const newestUtc = Date.UTC(ny, nm, nd);
  const today = new Date();
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const dayMs = 24 * 60 * 60 * 1000;
  const gap = (todayUtc - newestUtc) / dayMs;
  if (gap > 1) return { current: 0, best };

  let current = 1;
  for (let index = 1; index < uniqueDays.length; index += 1) {
    const [y, m, d] = uniqueDays[index - 1].split("-").map(Number);
    const previous = Date.UTC(y, m, d);
    const [cy, cm, cd] = uniqueDays[index].split("-").map(Number);
    const currentDay = Date.UTC(cy, cm, cd);
    if (previous - currentDay === dayMs) current += 1;
    else break;
  }

  return { current, best: Math.max(best, current) };
}

export function bestGlobalRank(ranks: Partial<Record<GameId, number>>) {
  const values = Object.values(ranks).filter((value): value is number => Number.isFinite(value));
  if (!values.length) return null;
  return Math.min(...values);
}

export function resolveAchievements({
  bests,
  totalGames,
  streaks,
}: {
  bests: BestScore[];
  totalGames: number;
  streaks: StreakSummary;
}): ProfileAchievement[] {
  const reaction = bests.find((best) => best.gameId === "reaction");
  const simon = bests.find((best) => best.gameId === "simon");

  return [
    {
      id: "first_win",
      label: "First Win",
      description: "Complete and save your first scored run.",
      icon: "🏆",
      unlocked: totalGames > 0 || bests.length > 0,
    },
    {
      id: "under_200",
      label: "Under 200ms",
      description: "Post a Reaction personal best at or under 200 ms.",
      icon: "⚡",
      unlocked: reaction !== undefined && reaction.score <= 200,
    },
    {
      id: "accuracy_95",
      label: "Accuracy 95%",
      description: "Hit 95% accuracy in Aim. Requires future session detail.",
      icon: "🎯",
      // Honest lock: profile payload does not include aim accuracy today.
      unlocked: false,
    },
    {
      id: "streak_7",
      label: "7 Day Streak",
      description: "Play on seven consecutive days.",
      icon: "🔥",
      unlocked: streaks.best >= 7 || streaks.current >= 7,
    },
    {
      id: "memory_expert",
      label: "Memory Expert",
      description: "Reach Simon Says level 12.",
      icon: "🧠",
      unlocked: simon !== undefined && simon.score >= 12,
    },
  ];
}

export function highlightStats({
  bests,
  totalGames,
  streaks,
  recentCount,
}: {
  bests: BestScore[];
  totalGames: number;
  streaks: StreakSummary;
  recentCount: number;
}) {
  const reaction = bests.find((best) => best.gameId === "reaction");
  const simon = bests.find((best) => best.gameId === "simon");
  const quickMath = bests.find((best) => best.gameId === "quick_math");

  return [
    {
      id: "reaction",
      label: getGame("reaction").name,
      value: reaction ? `${Math.round(reaction.score)} ms` : "—",
      hint: "Personal best",
    },
    {
      id: "simon",
      label: getGame("simon").name,
      value: simon ? `Level ${Math.round(simon.score)}` : "—",
      hint: "Personal best",
    },
    {
      id: "quick_math",
      label: getGame("quick_math").name,
      value: quickMath ? `${Math.round(quickMath.score)} correct` : "—",
      hint: "Personal best",
    },
    {
      id: "games",
      label: "Games played",
      value: String(totalGames),
      hint: "All-time sessions",
    },
    {
      id: "recent",
      label: "Recent sessions",
      value: String(recentCount),
      hint: "Latest recorded runs",
    },
    {
      id: "streak",
      label: "Current streak",
      value: streaks.current > 0 ? `${streaks.current} day${streaks.current === 1 ? "" : "s"}` : "—",
      hint: "Consecutive play days",
    },
    {
      id: "best_streak",
      label: "Best streak",
      value: streaks.best > 0 ? `${streaks.best} day${streaks.best === 1 ? "" : "s"}` : "—",
      hint: "Longest recorded run",
    },
  ] as const;
}
