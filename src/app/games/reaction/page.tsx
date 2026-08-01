import type { Metadata } from "next";
import { GameLayout } from "@/components/game-layout";
import { ReactionGame } from "@/components/games/reaction-game";
import { getPersonalBest } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Reaction",
  description: "Measure your reaction time across five precise rounds.",
};

export default async function ReactionPage() {
  const best = await getPersonalBest("reaction");
  return (
    <GameLayout eyebrow="Reflex / 5 rounds" title="Reaction" description="Wait for the arena to turn green, then click as quickly as you can. Anticipate the signal and the round becomes a false start.">
      <ReactionGame initialBest={best} />
    </GameLayout>
  );
}
