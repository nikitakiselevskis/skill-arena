import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { games } from "@/lib/data";
import { formatScore } from "@/lib/leaderboard";
import { getProfileData } from "@/lib/supabase/queries";

export async function generateMetadata({ params }: { params: Promise<{ username: string }> }): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}`, description: `Pulse Arena stats and rankings for @${username}.` };
}

export default async function PublicProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = await params;
  const data = await getProfileData(username);
  if (!data.profile && !data.error) notFound();
  if (!data.profile) {
    return <div className="page-shell grid min-h-[70vh] place-items-center py-16 text-center text-zinc-500">{data.error}</div>;
  }
  const { profile, bests, totalGames, ranks } = data;

  return (
    <div className="page-shell py-16 sm:py-24">
      <div className="flex flex-col gap-7 border-b border-white/[0.08] pb-12 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-center gap-5">
          <Avatar avatarKey={profile.avatarKey} size="lg" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">Public competitor</p>
            <h1 className="mt-1 text-4xl font-semibold tracking-tight">{profile.displayName}</h1>
            <p className="mt-1 text-sm text-zinc-500">@{profile.username}</p>
          </div>
        </div>
        <p className="flex items-center gap-2 text-sm text-zinc-500"><CalendarDays className="size-4" /> Joined {new Intl.DateTimeFormat("en", { month: "long", year: "numeric" }).format(new Date(profile.createdAt))}</p>
      </div>

      <div className="grid gap-px border-b border-white/[0.08] bg-white/[0.08] sm:grid-cols-2">
        <div className="bg-[#08090c] py-8 sm:px-5"><p className="text-xs text-zinc-600">Total games played</p><p className="mt-2 font-mono text-2xl">{totalGames}</p></div>
        <div className="bg-[#08090c] py-8 sm:px-5"><p className="text-xs text-zinc-600">Ranked disciplines</p><p className="mt-2 font-mono text-2xl">{bests.length} / {games.length}</p></div>
      </div>

      <section className="mt-16">
        <h2 className="mb-5 text-xl font-semibold">Best performances</h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {games.map((game) => {
            const best = bests.find((item) => item.gameId === game.id);
            const Icon = game.Icon;
            return (
              <div key={game.id} className="card rounded-2xl p-6">
                <Icon className="size-5 text-zinc-500" />
                <p className="mt-10 text-sm text-zinc-500">{game.name}</p>
                <p className="mt-2 font-mono text-2xl">{best ? formatScore(game.id, best.score) : "No score"}</p>
                <p className="mt-2 text-xs text-zinc-600">{ranks[game.id] ? `Global position #${ranks[game.id]}` : "Not ranked"}</p>
                {best && <p className="mt-5 text-xs text-zinc-700">Set {new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(best.achievedAt))}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-12 text-center">
        <Link href="/games" className="button-primary">Challenge this player <ArrowRight className="size-4" /></Link>
      </div>
    </div>
  );
}
