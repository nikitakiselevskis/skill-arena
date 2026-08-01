import type { GameId } from "@/lib/data";
import {
  Brain,
  Crosshair,
  Gauge,
  Timer,
  Waves,
  type LucideIcon,
} from "lucide-react";

export type GameCategory = {
  id: string;
  name: string;
  description: string;
  Icon: LucideIcon;
  gameIds: GameId[];
};

/** Category groupings built from existing game ids — no duplicated game definitions. */
export const gameCategories: GameCategory[] = [
  {
    id: "speed",
    name: "Speed",
    description: "How quickly you convert signal into action.",
    Icon: Gauge,
    gameIds: ["reaction", "multi_reaction"],
  },
  {
    id: "precision",
    name: "Precision",
    description: "Clean targeting under pressure.",
    Icon: Crosshair,
    gameIds: ["aim"],
  },
  {
    id: "memory",
    name: "Memory",
    description: "Hold patterns long enough to replay them perfectly.",
    Icon: Waves,
    gameIds: ["simon"],
  },
  {
    id: "logic",
    name: "Logic",
    description: "Rapid mental arithmetic when the clock is running.",
    Icon: Brain,
    gameIds: ["quick_math"],
  },
  {
    id: "timing",
    name: "Timing",
    description: "Composure and rhythm when the marker moves.",
    Icon: Timer,
    gameIds: ["timing"],
  },
];
