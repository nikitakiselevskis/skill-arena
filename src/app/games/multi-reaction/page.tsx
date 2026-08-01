import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { GameArenaLoading } from "@/components/game-arena-loading";
import { GameLayout } from "@/components/game-layout";
import { getPersonalBest } from "@/lib/supabase/queries";

const MultiReactionGame = dynamic(
  () => import("@/components/games/multi-reaction-game").then((module) => module.MultiReactionGame),
  { loading: () => <GameArenaLoading /> },
);

export const metadata: Metadata = {
  title: "Multi Reaction",
  description: "Average ten clean reaction starts while surviving false starts.",
  alternates: { canonical: "/games/multi-reaction" },
};

export default async function MultiReactionPage() {
  const best = await getPersonalBest("multi_reaction");
  return (
    <GameLayout
      eyebrow="Endurance / 10 rounds"
      title="Multi Reaction"
      description="Complete ten valid reaction times. False starts only restart the current round."
    >
      <MultiReactionGame initialBest={best} />
    </GameLayout>
  );
}
