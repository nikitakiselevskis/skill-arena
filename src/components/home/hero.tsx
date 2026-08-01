"use client";

import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { HomeDemoPreview } from "@/components/home/demo-preview";

export function HomeHero() {
  const reduceMotion = useReducedMotion();

  return (
    <section className="relative overflow-hidden border-b border-white/[0.06]">
      <div className="absolute inset-0 grid-fade opacity-70" aria-hidden="true" />
      <div
        className={`absolute left-1/2 top-0 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-lime-300/[0.07] blur-[120px] ${
          reduceMotion ? "" : "animate-pulse-soft"
        }`}
        aria-hidden="true"
      />
      <div className="page-shell relative grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:py-24">
        <div className="text-center lg:text-left">
          <motion.div
            className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.035] px-3 py-1.5 text-xs text-zinc-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <span className="grid size-5 place-items-center rounded-md bg-white text-black">
              <Zap className="size-3" fill="currentColor" aria-hidden="true" />
            </span>
            Pulse Arena
          </motion.div>

          <motion.h1
            className="heading-display text-balance text-4xl sm:text-6xl lg:text-[4.75rem] lg:leading-[0.95]"
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : 0.05, duration: 0.4 }}
          >
            Train faster.
            <br />
            Think faster.
            <br />
            <span className="text-lime-300">Compete globally.</span>
          </motion.h1>

          <motion.p
            className="lede mx-auto mt-6 max-w-xl text-base sm:text-lg lg:mx-0"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : 0.1, duration: 0.4 }}
          >
            Short competitive games designed to test reaction, memory, timing, aim and mental speed.
          </motion.p>

          <motion.div
            className="mt-9 flex w-full max-w-md flex-col justify-center gap-3 sm:mx-auto sm:max-w-none sm:flex-row lg:mx-0 lg:justify-start"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : 0.15, duration: 0.4 }}
          >
            <Link href="/games" className="button-primary px-7">
              Start Training <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <Link href="/leaderboard" className="button-secondary px-7">
              View Leaderboards
            </Link>
          </motion.div>
        </div>

        <div className="flex justify-center lg:justify-end">
          <HomeDemoPreview />
        </div>
      </div>
    </section>
  );
}
