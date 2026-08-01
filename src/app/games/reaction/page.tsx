import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { GameArenaLoading } from "@/components/game-arena-loading";
import { GameLayout } from "@/components/game-layout";
import { getPersonalBest } from "@/lib/supabase/queries";

const ReactionGame = dynamic(
  () => import("@/components/games/reaction-game").then((module) => module.ReactionGame),
  { loading: () => <GameArenaLoading /> },
);

export const metadata: Metadata = {
  title: "Reaction",
  description: "Measure your reaction time across five precise rounds.",
  alternates: { canonical: "/games/reaction" },
};

export default async function ReactionPage() {
  const best = await getPersonalBest("reaction");
  return (
    <GameLayout
      eyebrow="Reflex / 5 rounds"
      title="Reaction"
      description="Wait for the arena to turn green, then click as quickly as you can. Anticipate the signal and the round becomes a false start."
    >
      <ReactionGame initialBest={best} />
    </GameLayout>
  );
}
