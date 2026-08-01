import type { Metadata } from "next";
import { GameLayout } from "@/components/game-layout";
import { SimonGame } from "@/components/games/simon-game";
import { getPersonalBest } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Simon Says",
  description: "Repeat growing memory sequences for as long as you can.",
};

export default async function SimonPage() {
  const best = await getPersonalBest("simon");
  return (
    <GameLayout
      eyebrow="Memory / rising sequence"
      title="Simon Says"
      description="Watch the pattern, then repeat it. Every clear round adds one step. One wrong input ends the run."
    >
      <SimonGame initialBest={best} />
    </GameLayout>
  );
}
