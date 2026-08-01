import {
  CalendarDays,
  ChartColumn,
  History,
  Trophy,
  UserRound,
  Zap,
} from "lucide-react";

const features = [
  {
    title: "Personal bests",
    copy: "Track your strongest run in every discipline.",
    Icon: Zap,
  },
  {
    title: "Daily leaderboards",
    copy: "Reset the board every UTC day and fight for the top.",
    Icon: CalendarDays,
  },
  {
    title: "Weekly leaderboards",
    copy: "Compete across the full week, not just one session.",
    Icon: ChartColumn,
  },
  {
    title: "All-time rankings",
    copy: "See who owns the permanent standings.",
    Icon: Trophy,
  },
  {
    title: "Public profiles",
    copy: "Share a competitor page with ranks, bests, and history.",
    Icon: UserRound,
  },
  {
    title: "Score history",
    copy: "Review recent attempts and watch improvement stack up.",
    Icon: History,
  },
] as const;

export function HomeFeatures() {
  return (
    <section className="page-shell py-20 sm:py-28" aria-labelledby="home-features-heading">
      <div className="max-w-2xl">
        <p className="eyebrow">Platform</p>
        <h2 id="home-features-heading" className="heading-section mt-3.5 text-3xl sm:text-4xl">
          Built for competition.
        </h2>
        <p className="lede mt-4">
          Everything you need to measure improvement — without inventing vanity metrics.
        </p>
      </div>
      <div className="mt-10 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {features.map((feature) => (
          <article
            key={feature.title}
            className="rounded-[1.25rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
          >
            <span className="grid size-10 place-items-center rounded-[0.75rem] border border-white/10 bg-black/20 text-lime-300">
              <feature.Icon className="size-4" aria-hidden="true" />
            </span>
            <h3 className="mt-5 font-semibold tracking-[-0.01em]">{feature.title}</h3>
            <p className="mt-2 text-sm leading-6 text-zinc-400">{feature.copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
