import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { GameArenaLoading } from "@/components/game-arena-loading";
import { GameLayout } from "@/components/game-layout";
import { getPersonalBest } from "@/lib/supabase/queries";

const SimonGame = dynamic(
  () => import("@/components/games/simon-game").then((module) => module.SimonGame),
  { loading: () => <GameArenaLoading /> },
);

export const metadata: Metadata = {
  title: "Simon Says",
  description: "Repeat growing memory sequences for as long as you can.",
  alternates: { canonical: "/games/simon" },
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
