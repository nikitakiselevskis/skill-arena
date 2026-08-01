import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { gameHref, getGame } from "@/lib/data";
import { gameCategories } from "@/lib/game-categories";

export function HomeCategories() {
  return (
    <section className="page-shell py-20 sm:py-28" aria-labelledby="home-categories-heading">
      <div className="max-w-2xl">
        <p className="eyebrow">Disciplines</p>
        <h2 id="home-categories-heading" className="heading-section mt-3.5 text-3xl sm:text-4xl">
          Train the skills that matter.
        </h2>
        <p className="lede mt-4">
          Five competitive lanes. Six short games. Pick a discipline and start a scored run in seconds.
        </p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {gameCategories.map((category) => {
          const Icon = category.Icon;
          const related = category.gameIds.map((id) => getGame(id));
          const primary = related[0];
          return (
            <article
              key={category.id}
              className="card flex h-full flex-col rounded-[1.5rem] p-6"
            >
              <span className="grid size-11 place-items-center rounded-[0.875rem] border border-white/10 bg-white/[0.03] text-lime-300">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-6 text-xl font-semibold tracking-[-0.02em]">{category.name}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-400">{category.description}</p>
              <ul className="mt-5 mb-6 flex flex-1 flex-wrap content-start gap-2">
                {related.map((game) => (
                  <li key={game.id}>
                    <Link
                      href={gameHref(game.id)}
                      className="inline-flex rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-300 transition hover:border-white/20 hover:text-white"
                    >
                      {game.name}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link
                href={gameHref(primary.id)}
                className="button-secondary mt-auto min-h-10 w-full px-4 py-2.5 text-sm"
              >
                Play {primary.name} <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
