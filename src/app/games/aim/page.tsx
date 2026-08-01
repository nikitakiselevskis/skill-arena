import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { GameArenaLoading } from "@/components/game-arena-loading";
import { GameLayout } from "@/components/game-layout";
import { getPersonalBest } from "@/lib/supabase/queries";

const AimGame = dynamic(
  () => import("@/components/games/aim-game").then((module) => module.AimGame),
  { loading: () => <GameArenaLoading /> },
);

export const metadata: Metadata = {
  title: "Aim",
  description: "Clear twenty targets with speed and precision.",
  alternates: { canonical: "/games/aim" },
};

export default async function AimPage() {
  const best = await getPersonalBest("aim");
  return (
    <GameLayout
      eyebrow="Precision / 20 targets"
      title="Aim"
      description="Clear twenty targets as quickly as possible. Every click outside the target is recorded as a miss."
    >
      <AimGame initialBest={best} />
    </GameLayout>
  );
}
