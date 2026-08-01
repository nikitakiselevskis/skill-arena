import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { gameHref, type GameInfo } from "@/lib/data";

export function GameCard({ game }: { game: GameInfo }) {
  const { Icon } = game;
  return (
    <Link
      href={gameHref(game.id)}
      className="card group relative overflow-hidden rounded-2xl p-6 transition duration-300 hover:-translate-y-1 hover:border-white/20"
    >
      <div className={`absolute inset-0 bg-gradient-to-br ${game.accent} opacity-45 transition-opacity group-hover:opacity-70`} />
      <div className="relative">
        <div className="mb-14 flex items-start justify-between">
          <span className="grid size-11 place-items-center rounded-xl border border-white/10 bg-black/20">
            <Icon className="size-5" aria-hidden="true" />
          </span>
          <ArrowUpRight className="size-5 text-zinc-600 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
        </div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">{game.eyebrow}</p>
        <h3 className="text-2xl font-semibold tracking-tight">{game.name}</h3>
        <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-400">{game.description}</p>
        <p className="mt-6 text-xs text-zinc-500">Scored by {game.metric.toLowerCase()}</p>
      </div>
    </Link>
  );
}
