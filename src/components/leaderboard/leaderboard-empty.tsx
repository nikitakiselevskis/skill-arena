import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import { gameHref, type GameId } from "@/lib/data";

export function LeaderboardEmpty({
  gameId,
  message = "No scores in this period.",
}: {
  gameId: GameId;
  message?: string;
}) {
  return (
    <div className="rounded-[1.5rem] border border-white/[0.08] bg-gradient-to-b from-white/[0.03] to-transparent px-6 py-16 text-center sm:px-10">
      <div className="relative mx-auto grid size-20 place-items-center">
        <div className="absolute inset-0 rounded-full bg-lime-300/10 blur-xl" aria-hidden="true" />
        <span className="relative grid size-16 place-items-center rounded-[1.25rem] border border-white/10 bg-[#101218] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <Trophy className="size-7 text-zinc-500" aria-hidden="true" />
        </span>
      </div>
      <h3 className="mt-7 text-xl font-semibold tracking-[-0.02em] text-zinc-100">{message}</h3>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-zinc-500">
        The board is open. Post a clean run and take the first seat before anyone else claims it.
      </p>
      <Link href={gameHref(gameId)} className="button-primary mt-8">
        Play your first game <ArrowRight className="size-4" aria-hidden="true" />
      </Link>
    </div>
  );
}
