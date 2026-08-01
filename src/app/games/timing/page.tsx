import type { Metadata } from "next";
import { GameLayout } from "@/components/game-layout";
import { TimingGame } from "@/components/games/timing-game";
import { getPersonalBest } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Timing",
  description: "Test control and rhythm across five timing rounds.",
};

export default async function TimingPage() {
  const best = await getPersonalBest("timing");
  return (
    <GameLayout eyebrow="Control / 5 rounds" title="Timing" description="Stop the moving marker as close to the center as possible. Each round runs at a slightly different speed.">
      <TimingGame initialBest={best} />
    </GameLayout>
  );
}
