import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gameHref, type GameInfo } from "@/lib/data";

export function GameCard({ game }: { game: GameInfo }) {
  const { Icon } = game;
  return (
    <Link
      href={gameHref(game.id)}
      className="card card-interactive group relative overflow-hidden rounded-[1.5rem] p-6 sm:p-7"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${game.accent} opacity-40 transition-opacity duration-300 group-hover:opacity-70`} />
      <div className="relative">
        <div className="mb-12 flex items-start justify-between sm:mb-14">
          <span className="grid size-11 place-items-center rounded-[0.875rem] border border-white/10 bg-black/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] transition duration-300 group-hover:border-white/20 group-hover:bg-black/35">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <ArrowUpRight className="size-5 text-zinc-500 transition duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
        </div>
        <p className="mb-2.5 text-[0.6875rem] font-semibold uppercase tracking-[0.2em] text-zinc-500">{game.eyebrow}</p>
        <h3 className="text-2xl font-semibold tracking-[-0.03em]">{game.name}</h3>
        <p className="mt-3.5 max-w-sm text-sm leading-6 text-zinc-400">{game.description}</p>
        <p className="mt-7 text-xs tracking-wide text-zinc-500">Scored by {game.metric.toLowerCase()}</p>
      </div>
    </Link>
  );
}
