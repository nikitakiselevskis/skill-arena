import Link from "next/link";

export function HomeProof() {
  return (
    <section className="border-y border-white/[0.06]" aria-labelledby="home-proof-heading">
      <div className="page-shell py-20 sm:py-24">
        <div className="card overflow-hidden rounded-[1.75rem] px-6 py-14 text-center sm:px-12">
          <p className="eyebrow">Early arena</p>
          <h2 id="home-proof-heading" className="heading-section mx-auto mt-4 max-w-3xl text-3xl sm:text-4xl">
            Built for players who enjoy improving one attempt at a time.
          </h2>
          <p className="lede mx-auto mt-5 max-w-2xl">
            No invented user counts. No manufactured reviews. Just short skill games, honest scores, and public rankings.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/games" className="nav-link text-sm">Games →</Link>
            <Link href="/leaderboard" className="nav-link text-sm">Leaderboards →</Link>
            <Link href="/signup" className="nav-link text-sm">Sign Up →</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
