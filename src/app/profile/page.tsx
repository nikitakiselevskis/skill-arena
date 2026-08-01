import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, CalendarDays, TrendingUp } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { ProfileEditor } from "@/components/profile-editor";
import { gameHref, games, type GameId } from "@/lib/data";
import { formatScore, formatScoreDelta, improvementDelta } from "@/lib/leaderboard";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getProfileData } from "@/lib/supabase/queries";
import { getCurrentUser } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your Pulse Arena performance profile.",
};

function improvementFor(gameId: GameId, attempts: Array<{ gameId: GameId; score: number }>) {
  const recent = attempts.filter((attempt) => attempt.gameId === gameId).slice(0, 2);
  if (recent.length < 2) return null;
  return improvementDelta(gameId, recent[0].score, recent[1].score);
}

export default async function ProfilePage() {
  if (!isSupabaseConfigured) {
    return (
      <div className="page-shell grid min-h-[70vh] place-items-center py-16 text-center">
        <div className="max-w-lg"><h1 className="text-4xl font-semibold tracking-tight">Connect your player profile.</h1><p className="mt-4 leading-7 text-zinc-500">Add the Supabase values from <code>.env.example</code> to <code>.env.local</code>, then restart the development server.</p></div>
      </div>
    );
  }
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/profile");
  const data = await getProfileData();
  if (!data.profile) redirect("/signup");
  const { profile, bests, attempts, totalGames, ranks } = data;

  return (
    <div className="page-shell py-16 sm:py-24">
      <div className="flex flex-col gap-8 border-b border-white/[0.08] pb-12 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-5">
          <Avatar avatarKey={profile.avatarKey} size="lg" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Competitor</p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight">{profile.displayName}</h1>
            <p className="mt-1 text-sm text-zinc-500">@{profile.username}</p>
          </div>
        </div>
        <Link href="/games" className="button-primary">Start a run <ArrowRight className="size-4" /></Link>
      </div>

      <div className="grid gap-px border-b border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
        {[["Games played", String(totalGames)], ["Ranked games", String(bests.length)], ["Member since", new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(new Date(profile.createdAt))]].map(([label, value]) => (
          <div key={label} className="bg-[#08090c] py-8 sm:px-5">
            <p className="text-xs text-zinc-600">{label}</p>
            <p className="mt-2 font-mono text-2xl">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-16 grid gap-10 lg:grid-cols-[1.4fr_0.6fr]">
        <section>
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Game performance</h2>
            <TrendingUp className="size-4 text-lime-300" />
          </div>
          <div className="space-y-3">
            {games.map((game) => {
              const best = bests.find((item) => item.gameId === game.id);
              const improvement = improvementFor(game.id, attempts);
              const Icon = game.Icon;
              return (
              <div key={game.id} className="card flex items-center gap-4 rounded-2xl p-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-black/20"><Icon className="size-5 text-zinc-300" /></span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{game.name}</p>
                  <p className="mt-1 text-xs text-zinc-600">
                    {ranks[game.id] ? `Global #${ranks[game.id]}` : "Not ranked yet"}
                    {improvement !== null && ` · ${formatScoreDelta(game.id, improvement)} recent`}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-mono text-sm">{best ? formatScore(game.id, best.score) : "No score"}</p>
                  <Link href={gameHref(game.id)} className="mt-1 inline-block text-xs text-lime-300 hover:text-lime-200">Play again</Link>
                </div>
              </div>
            )})}
          </div>
        </section>

        <section>
          <h2 className="mb-5 text-xl font-semibold">Profile settings</h2>
          <ProfileEditor displayName={profile.displayName} avatarKey={profile.avatarKey} />
        </section>
      </div>

      <section className="mt-16">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-semibold">Recent attempts</h2><CalendarDays className="size-4 text-zinc-600" /></div>
        <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
          {attempts.length ? attempts.slice(0, 8).map((attempt) => (
            <div key={attempt.id} className="grid grid-cols-[1fr_auto] items-center gap-4 border-b border-white/[0.06] px-5 py-4 last:border-0 sm:grid-cols-[1fr_1fr_auto]">
              <span className="text-sm font-medium capitalize">{attempt.gameId}</span>
              <span className="hidden text-xs text-zinc-600 sm:block">{new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(attempt.createdAt))}</span>
              <span className="font-mono text-sm">{formatScore(attempt.gameId, attempt.score)}</span>
            </div>
          )) : <div className="px-6 py-14 text-center"><p className="text-zinc-300">No attempts yet.</p><p className="mt-2 text-sm text-zinc-600">Complete any game to begin your record.</p></div>}
        </div>
      </section>
    </div>
  );
}
