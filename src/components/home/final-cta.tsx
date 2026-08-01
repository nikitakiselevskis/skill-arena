import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function HomeFinalCta() {
  return (
    <section className="page-shell py-20 sm:py-28" aria-labelledby="home-final-cta-heading">
      <div className="card relative overflow-hidden rounded-[1.75rem] px-6 py-16 text-center sm:px-12 sm:py-20">
        <div className="absolute left-1/2 top-0 h-48 w-96 -translate-x-1/2 rounded-full bg-lime-300/10 blur-[90px]" aria-hidden="true" />
        <h2 id="home-final-cta-heading" className="heading-section relative text-balance text-3xl sm:text-5xl">
          Ready to test yourself?
        </h2>
        <p className="lede relative mx-auto mt-5 max-w-xl">
          Jump into a challenge now, or create an account to save scores and climb the rankings.
        </p>
        <div className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/games" className="button-primary px-7">
            Start Playing <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
          <Link href="/signup" className="button-secondary px-7">
            Create Account
          </Link>
        </div>
      </div>
    </section>
  );
}
