const steps = [
  {
    number: "01",
    title: "Choose a challenge",
    copy: "Pick Reaction, Aim, Timing, Memory, or Quick Math and learn the rules in seconds.",
  },
  {
    number: "02",
    title: "Set your best score",
    copy: "Every clean run can become a personal best saved to your profile.",
  },
  {
    number: "03",
    title: "Climb the leaderboard",
    copy: "Compare daily, weekly, and all-time rankings — then beat your mark again.",
  },
] as const;

export function HomeHowItWorks() {
  return (
    <section className="border-y border-white/[0.06] bg-white/[0.015]" aria-labelledby="home-how-heading">
      <div className="page-shell py-20 sm:py-28">
        <div className="max-w-2xl">
          <p className="eyebrow">Flow</p>
          <h2 id="home-how-heading" className="heading-section mt-3.5 text-3xl sm:text-4xl">
            How it works.
          </h2>
        </div>
        <ol className="mt-12 grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <li key={step.number} className="card rounded-[1.5rem] p-6">
              <p className="font-mono text-xs tracking-[0.18em] text-lime-300">{step.number}</p>
              <h3 className="mt-6 text-xl font-semibold tracking-[-0.02em]">{step.title}</h3>
              <p className="mt-3 text-sm leading-6 text-zinc-400">{step.copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
