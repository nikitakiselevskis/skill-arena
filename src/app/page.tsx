import Link from "next/link";
import { ArrowRight, Sparkles, Swords, Trophy } from "lucide-react";
import { GameCard } from "@/components/game-card";
import { LeaderboardPreview } from "@/components/leaderboard-preview";
import { games } from "@/lib/data";
import { getLeaderboard } from "@/lib/supabase/queries";

export const revalidate = 300;

export default async function Home() {
  const leaderboard = await getLeaderboard("reaction", "all", 5);
  const highlights = [
    [`${games.length}`, "Skill games"],
    ["Live", "Rankings"],
    ["Guest", "Play ready"],
  ] as const;

  return (
    <>
      <section className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 grid-fade opacity-80" />
        <div className="absolute left-1/2 top-10 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-lime-300/[0.055] blur-[120px]" />
        <div className="page-shell relative flex min-h-[640px] flex-col items-center justify-center py-20 text-center sm:min-h-[720px] sm:py-28">
          <div className="surface-chip mb-9 animate-fade-up">
            <Sparkles className="size-3.5 text-lime-300" aria-hidden="true" /> Season 01 is live
          </div>
          <h1 className="heading-display text-balance max-w-5xl text-5xl sm:text-8xl lg:text-[7.5rem] animate-fade-up [animation-delay:60ms]">
            Prove your skill.
          </h1>
          <p className="lede text-balance mt-8 max-w-2xl text-base sm:text-lg animate-fade-up [animation-delay:120ms]">
            Short competitive games built to test reaction, precision, and control. Improve your scores, climb the ranks, and challenge anyone.
          </p>
          <div className="mt-11 flex w-full max-w-sm flex-col justify-center gap-3.5 sm:max-w-none sm:flex-row animate-fade-up [animation-delay:180ms]">
            <Link href="/games" className="button-primary px-7">
              Play now <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href="/leaderboard" className="button-secondary px-7">View leaderboard</Link>
          </div>
          <div className="mt-16 grid w-full max-w-3xl grid-cols-3 border-y border-white/[0.08] py-6 animate-fade-up [animation-delay:240ms] sm:mt-20">
            {highlights.map(([value, label]) => (
              <div key={label} className="border-r border-white/[0.08] px-2 last:border-0 sm:px-4">
                <p className="font-mono text-base tracking-tight text-zinc-200 sm:text-xl">{value}</p>
                <p className="mt-1.5 text-[10px] uppercase tracking-[0.16em] text-zinc-500 sm:text-xs">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-shell py-24 sm:py-32">
        <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">The arena</p>
            <h2 className="heading-section mt-3.5 text-4xl">Ways to compete.</h2>
          </div>
          <Link href="/games" className="nav-link text-sm">Explore all games →</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 md:gap-5">
          {games.map((game) => <GameCard key={game.id} game={game} />)}
        </div>
      </section>

      <section className="border-y border-white/[0.06] bg-white/[0.015]">
        <div className="page-shell grid gap-12 py-24 lg:grid-cols-[0.75fr_1.25fr] lg:items-center lg:gap-16">
          <div>
            <span className="grid size-12 place-items-center rounded-[0.875rem] border border-lime-300/20 bg-lime-300/[0.06] text-lime-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <Trophy className="size-5" aria-hidden="true" />
            </span>
            <p className="eyebrow mt-8">Current season</p>
            <h2 className="heading-section mt-3.5 text-4xl">Zero Hour</h2>
            <p className="lede mt-5 max-w-md">
              Four weeks. Six disciplines. Your best scores determine your global rank.
            </p>
            <div className="mt-9 h-1.5 max-w-md overflow-hidden rounded-full bg-white/10 shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]">
              <div className="season-progress h-full w-[57%] rounded-full bg-lime-300" />
            </div>
            <p className="mt-2.5 text-xs tracking-wide text-zinc-500">Season progress</p>
          </div>
          <LeaderboardPreview rows={leaderboard.rows.slice(0, 5)} gameId="reaction" error={leaderboard.error} />
        </div>
      </section>

      <section className="page-shell py-24 sm:py-32">
        <div className="card relative overflow-hidden rounded-[1.75rem] px-6 py-20 text-center sm:px-12 sm:py-24">
          <div className="absolute left-1/2 top-0 h-48 w-96 -translate-x-1/2 rounded-full bg-violet-400/10 blur-[90px]" />
          <Swords className="relative mx-auto size-7 text-violet-300" aria-hidden="true" />
          <h2 className="heading-section relative mt-7 text-balance text-4xl sm:text-5xl">
            Challenge your friends.
          </h2>
          <p className="lede relative mx-auto mt-5 max-w-xl">
            Finish a run, share the challenge link, and settle it with skill. No account required.
          </p>
          <Link href="/games" className="button-primary relative mt-9">
            Choose your game <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}
