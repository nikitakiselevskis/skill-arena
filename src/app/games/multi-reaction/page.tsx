import type { Metadata } from "next";
import { GameLayout } from "@/components/game-layout";
import { MultiReactionGame } from "@/components/games/multi-reaction-game";
import { getPersonalBest } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Multi Reaction",
  description: "Average your reaction time across ten precise rounds.",
};

export default async function MultiReactionPage() {
  const best = await getPersonalBest("multi_reaction");
  return (
    <GameLayout
      eyebrow="Endurance / 10 rounds"
      title="Multi Reaction"
      description="Complete ten valid reaction starts. Click only after the arena turns green. A false start restarts the current round, not the entire run."
    >
      <MultiReactionGame initialBest={best} />
    </GameLayout>
  );
}
