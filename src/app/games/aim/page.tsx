import type { Metadata } from "next";
import { GameLayout } from "@/components/game-layout";
import { AimGame } from "@/components/games/aim-game";
import { getPersonalBest } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Aim",
  description: "Clear twenty targets with speed and precision.",
};

export default async function AimPage() {
  const best = await getPersonalBest("aim");
  return (
    <GameLayout eyebrow="Precision / 20 targets" title="Aim" description="Clear twenty targets as quickly as possible. Every click outside the target is recorded as a miss.">
      <AimGame initialBest={best} />
    </GameLayout>
  );
}
