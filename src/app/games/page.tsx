import type { Metadata } from "next";
import { GameCard } from "@/components/game-card";
import { games } from "@/lib/data";

export const metadata: Metadata = {
  title: "Games",
  description: "Choose a skill game and set your best score.",
};

export default function GamesPage() {
  return (
    <div className="page-shell py-16 sm:py-24">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-lime-300">Game library</p>
        <h1 className="mt-4 text-5xl font-semibold tracking-[-0.05em] sm:text-6xl">Choose your test.</h1>
        <p className="mt-5 text-lg leading-8 text-zinc-400">Each game takes less than a minute to learn. Mastering it is another matter.</p>
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {games.map((game) => <GameCard key={game.id} game={game} />)}
      </div>
      <div className="mt-16 grid gap-px overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
        {[["01", "Play", "Pick a discipline and complete a scored run."], ["02", "Improve", "Personal bests stay saved on this device."], ["03", "Challenge", "Share a result link and invite a rematch."]].map(([number, title, copy]) => (
          <div key={number} className="bg-[#0d0f13] p-6">
            <p className="font-mono text-xs text-zinc-600">{number}</p>
            <h2 className="mt-8 font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-zinc-500">{copy}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
