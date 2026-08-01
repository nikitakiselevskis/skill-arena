import {
  Brain,
  Crosshair,
  Gauge,
  Layers,
  Music2,
  Timer,
  type LucideIcon,
} from "lucide-react";

export type GameId =
  | "reaction"
  | "aim"
  | "timing"
  | "multi_reaction"
  | "simon"
  | "quick_math";

export type ScoreDirection = "lower" | "higher";

export type GameInfo = {
  id: GameId;
  name: string;
  description: string;
  eyebrow: string;
  metric: string;
  direction: ScoreDirection;
  Icon: LucideIcon;
  accent: string;
};

export const games: GameInfo[] = [
  {
    id: "reaction",
    name: "Reaction",
    description: "Five starts. No guessing. Find out how quickly your brain becomes action.",
    eyebrow: "Reflex",
    metric: "Milliseconds",
    direction: "lower",
    Icon: Gauge,
    accent: "from-lime-300/20 to-emerald-400/5",
  },
  {
    id: "aim",
    name: "Aim",
    description: "Twenty precise targets against the clock. Every miss affects your accuracy.",
    eyebrow: "Precision",
    metric: "Speed + accuracy",
    direction: "lower",
    Icon: Crosshair,
    accent: "from-cyan-300/20 to-blue-500/5",
  },
  {
    id: "timing",
    name: "Timing",
    description: "Stop the moving marker on center. Rhythm, composure, and five clean rounds.",
    eyebrow: "Control",
    metric: "Center distance",
    direction: "higher",
    Icon: Timer,
    accent: "from-violet-300/20 to-fuchsia-500/5",
  },
  {
    id: "multi_reaction",
    name: "Multi Reaction",
    description: "Ten clean reaction starts. False starts reset the current round, not the run.",
    eyebrow: "Endurance",
    metric: "Average milliseconds",
    direction: "lower",
    Icon: Layers,
    accent: "from-amber-300/20 to-orange-500/5",
  },
  {
    id: "simon",
    name: "Simon Says",
    description: "Watch the pattern, repeat it, and survive one more step each round.",
    eyebrow: "Memory",
    metric: "Sequence length",
    direction: "higher",
    Icon: Music2,
    accent: "from-rose-300/20 to-pink-500/5",
  },
  {
    id: "quick_math",
    name: "Quick Math",
    description: "Thirty seconds of rapid mental arithmetic. Correct answers are the only score that matters.",
    eyebrow: "Focus",
    metric: "Correct answers",
    direction: "higher",
    Icon: Brain,
    accent: "from-sky-300/20 to-indigo-500/5",
  },
];

export const gameIds = games.map((game) => game.id);

export const gameSlugs: Record<GameId, string> = {
  reaction: "reaction",
  aim: "aim",
  timing: "timing",
  multi_reaction: "multi-reaction",
  simon: "simon",
  quick_math: "quick-math",
};

export function getGame(gameId: GameId) {
  return games.find((game) => game.id === gameId)!;
}

export function scoreDirection(gameId: GameId): ScoreDirection {
  return getGame(gameId).direction;
}

export function gameHref(gameId: GameId) {
  return `/games/${gameSlugs[gameId]}`;
}

export function leaderboardHref(gameId: GameId) {
  return `/leaderboard/${gameSlugs[gameId]}`;
}

export function gameIdFromSlug(slug: string | null | undefined): GameId | null {
  if (!slug) return null;
  const match = (Object.entries(gameSlugs) as Array<[GameId, string]>).find(([, value]) => value === slug);
  return match?.[0] ?? null;
}
