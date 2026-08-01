import type { Metadata } from "next";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GameCard } from "@/components/game-card";
import { HomeCategories } from "@/components/home/categories";
import { HomeFeatures } from "@/components/home/features";
import { HomeFinalCta } from "@/components/home/final-cta";
import { HomeHowItWorks } from "@/components/home/how-it-works";
import { HomeProof } from "@/components/home/proof";
import { LeaderboardPreview } from "@/components/leaderboard-preview";
import { games } from "@/lib/data";
import { getLeaderboard } from "@/lib/supabase/queries";

const HomeHero = dynamic(
  () => import("@/components/home/hero").then((module) => module.HomeHero),
  {
    loading: () => (
      <section className="page-shell grid min-h-[560px] place-items-center py-20" aria-hidden="true">
        <div className="h-8 w-48 animate-pulse rounded bg-white/5" />
      </section>
    ),
  },
);

export const metadata: Metadata = {
  title: {
    absolute: "Pulse Arena — Train faster. Compete globally.",
  },
  description:
    "Pulse Arena is a competitive browser platform for short skill games — reaction, aim, timing, memory, and quick math with personal bests and live leaderboards.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Pulse Arena — Train faster. Compete globally.",
    description:
      "Short competitive games for reaction, memory, timing, aim, and mental speed. Set personal bests and climb public rankings.",
    type: "website",
    siteName: "Pulse Arena",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pulse Arena — Train faster. Compete globally.",
    description:
      "Short competitive skill games with personal bests and public leaderboards.",
  },
};

export const revalidate = 300;

export default async function Home() {
  const leaderboard = await getLeaderboard("reaction", "all", 5);

  return (
    <>
      <HomeHero />

      <HomeCategories />

      <HomeHowItWorks />

      <section className="page-shell py-20 sm:py-28" aria-labelledby="home-games-heading">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow">Arena catalog</p>
            <h2 id="home-games-heading" className="heading-section mt-3.5 text-3xl sm:text-4xl">
              Every challenge, ready to play.
            </h2>
          </div>
          <Link href="/games" className="nav-link text-sm">
            Browse all games →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </div>
      </section>

      <HomeFeatures />

      <section className="border-y border-white/[0.06] bg-white/[0.015]" aria-labelledby="home-rankings-heading">
        <div className="page-shell grid gap-10 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-14 sm:py-28">
          <div>
            <p className="eyebrow">Live rankings</p>
            <h2 id="home-rankings-heading" className="heading-section mt-3.5 text-3xl sm:text-4xl">
              Real scores. Public boards.
            </h2>
            <p className="lede mt-4 max-w-md">
              Reaction standings from the live leaderboard — not demo numbers. Empty seats mean the board is still open.
            </p>
            <Link href="/leaderboard" className="button-secondary mt-8">
              View Leaderboards <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <LeaderboardPreview
            rows={leaderboard.rows.slice(0, 5)}
            gameId="reaction"
            error={leaderboard.error}
          />
        </div>
      </section>

      <HomeProof />
      <HomeFinalCta />
    </>
  );
}
