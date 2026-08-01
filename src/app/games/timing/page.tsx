import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { GameArenaLoading } from "@/components/game-arena-loading";
import { GameLayout } from "@/components/game-layout";
import { getPersonalBest } from "@/lib/supabase/queries";

const TimingGame = dynamic(
  () => import("@/components/games/timing-game").then((module) => module.TimingGame),
  { loading: () => <GameArenaLoading /> },
);

export const metadata: Metadata = {
  title: "Timing",
  description: "Test control and rhythm across five timing rounds.",
  alternates: { canonical: "/games/timing" },
};

export default async function TimingPage() {
  const best = await getPersonalBest("timing");
  return (
    <GameLayout
      eyebrow="Control / 5 rounds"
      title="Timing"
      description="Stop the moving marker as close to the center as possible. Each round runs at a slightly different speed."
    >
      <TimingGame initialBest={best} />
    </GameLayout>
  );
}
