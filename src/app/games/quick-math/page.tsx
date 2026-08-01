import type { Metadata } from "next";
import dynamic from "next/dynamic";
import { GameArenaLoading } from "@/components/game-arena-loading";
import { GameLayout } from "@/components/game-layout";
import { getPersonalBest } from "@/lib/supabase/queries";

const QuickMathGame = dynamic(
  () => import("@/components/games/quick-math-game").then((module) => module.QuickMathGame),
  { loading: () => <GameArenaLoading /> },
);

export const metadata: Metadata = {
  title: "Quick Math",
  description: "Answer as many arithmetic problems as you can in thirty seconds.",
  alternates: { canonical: "/games/quick-math" },
};

export default async function QuickMathPage() {
  const best = await getPersonalBest("quick_math");
  return (
    <GameLayout
      eyebrow="Focus / 30 seconds"
      title="Quick Math"
      description="Thirty seconds of rapid mental arithmetic. Only correct answers count toward your score."
    >
      <QuickMathGame initialBest={best} />
    </GameLayout>
  );
}
