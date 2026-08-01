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
        <p className="eyebrow">Game library</p>
        <h1 className="heading-display mt-4 text-5xl sm:text-6xl">Choose your test.</h1>
        <p className="lede mt-5 text-lg">Each game takes less than a minute to learn. Mastering it is another matter.</p>
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
        {games.map((game) => <GameCard key={game.id} game={game} />)}
      </div>
      <div className="mt-16 grid gap-px overflow-hidden rounded-[1.5rem] border border-white/[0.08] bg-white/[0.08] shadow-[0_18px_48px_rgba(0,0,0,0.22)] sm:grid-cols-3">
        {[["01", "Play", "Pick a discipline and complete a scored run."], ["02", "Improve", "Personal bests stay saved on this device."], ["03", "Challenge", "Share a result link and invite a rematch."]].map(([number, title, copy]) => (
          <div key={number} className="bg-[#0d0f13] p-6 sm:p-7">
            <p className="font-mono text-xs tracking-wide text-zinc-500">{number}</p>
            <h2 className="mt-8 font-semibold tracking-[-0.02em]">{title}</h2>
            <p className="mt-2.5 text-sm leading-6 text-zinc-500">{copy}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
