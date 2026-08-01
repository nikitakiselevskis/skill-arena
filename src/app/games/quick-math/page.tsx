import type { Metadata } from "next";
import { GameLayout } from "@/components/game-layout";
import { QuickMathGame } from "@/components/games/quick-math-game";
import { getPersonalBest } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Quick Math",
  description: "Solve as many mental math problems as you can in thirty seconds.",
};

export default async function QuickMathPage() {
  const best = await getPersonalBest("quick_math");
  return (
    <GameLayout
      eyebrow="Focus / 30 seconds"
      title="Quick Math"
      description="Answer addition, subtraction, and multiplication problems as quickly as you can. Only correct answers count toward your score."
    >
      <QuickMathGame initialBest={best} />
    </GameLayout>
  );
}
