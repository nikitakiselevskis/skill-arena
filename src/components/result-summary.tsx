"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  Cloud,
  HardDrive,
  LayoutGrid,
  LoaderCircle,
  RotateCcw,
  Share2,
  Trophy,
  UserRound,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import type { SaveState } from "@/hooks/use-game-score";
import { leaderboardHref, type GameId } from "@/lib/data";
import {
  formatScore,
  formatScoreDelta,
  improvementDelta,
  type LeaderboardRow,
} from "@/lib/leaderboard";
import {
  getResultFeedback,
  type ResultMetrics,
} from "@/lib/result-feedback";
import { getUiSoundController } from "@/lib/ui-sound";

export type ResultStat = {
  label: string;
  value: string;
};

type ResultSummaryProps = {
  gameId: GameId;
  title: string;
  result: string;
  score: number;
  stats: ResultStat[];
  onRestart: () => void;
  saveState?: SaveState;
  saveError?: string | null;
  previousBest?: number | null;
  isNewPersonalBest?: boolean;
  metrics?: ResultMetrics;
};

const toneStyles = {
  gold: "border-amber-300/25 bg-amber-300/[0.08] text-amber-100",
  green: "border-lime-300/25 bg-lime-300/[0.08] text-lime-100",
  blue: "border-sky-300/25 bg-sky-300/[0.08] text-sky-100",
  neutral: "border-white/10 bg-white/[0.03] text-zinc-300",
} as const;

export function ResultSummary({
  gameId,
  title,
  result,
  score,
  stats,
  onRestart,
  saveState = "idle",
  saveError,
  previousBest = null,
  isNewPersonalBest = false,
  metrics = {},
}: ResultSummaryProps) {
  const reduceMotion = useReducedMotion();
  const [shared, setShared] = useState(false);
  const [rankQuery, setRankQuery] = useState<{
    key: string;
    rank: number | null;
    done: boolean;
  } | null>(null);

  const feedback = useMemo(
    () => getResultFeedback({ gameId, score, isNewPersonalBest, metrics }),
    [gameId, score, isNewPersonalBest, metrics],
  );

  const improvedBy = previousBest === null
    ? null
    : improvementDelta(gameId, score, previousBest);
  const showProgress = previousBest !== null && improvedBy !== null;
  const displayedBest = isNewPersonalBest ? score : previousBest;
  const deltaText = improvedBy === null
    ? "—"
    : improvedBy === 0
      ? "Same score"
      : formatScoreDelta(gameId, Math.abs(improvedBy)).replace(/^\+/, improvedBy > 0 ? "+" : "");

  const rankKey = `${gameId}:saved`;
  const rankReady = saveState === "saved" && rankQuery?.key === rankKey && rankQuery.done;
  const rankLoading = saveState === "saved" && !rankReady;
  const rank = rankReady ? rankQuery.rank : null;

  useEffect(() => {
    const sounds = getUiSoundController();
    sounds.play("result_reveal");
    if (isNewPersonalBest) sounds.play("personal_best");
  }, [isNewPersonalBest]);

  useEffect(() => {
    if (saveState !== "saved") return;

    let cancelled = false;
    const key = `${gameId}:saved`;

    void fetch(`/api/leaderboard?game=${gameId}&period=all&offset=0`, {
      credentials: "same-origin",
    })
      .then(async (response) => {
        if (!response.ok) return null;
        return response.json() as Promise<{ rows?: LeaderboardRow[] }>;
      })
      .then((payload) => {
        if (cancelled) return;
        const own = payload?.rows?.find((row) => row.isCurrentUser);
        setRankQuery({ key, rank: own?.position ?? null, done: true });
      })
      .catch(() => {
        if (!cancelled) setRankQuery({ key, rank: null, done: true });
      });

    return () => {
      cancelled = true;
    };
  }, [gameId, saveState]);

  async function share() {
    const url = new URL(window.location.href);
    url.searchParams.set("challenge", result);
    const text = `I scored ${result} in Pulse Arena ${title}. Can you beat my score?`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Pulse Arena challenge", text, url: url.toString() });
      } else {
        await navigator.clipboard.writeText(`${text} ${url.toString()}`);
      }
      getUiSoundController().play("share_success");
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }

  const entrance = reduceMotion
    ? { initial: false as const, animate: { opacity: 1 } }
    : {
      initial: { opacity: 0, y: 16, scale: 0.985 },
      animate: { opacity: 1, y: 0, scale: 1 },
    };

  const stagger = reduceMotion ? 0 : 0.05;

  return (
    <motion.section
      className="card overflow-hidden rounded-[1.5rem]"
      aria-live="polite"
      aria-label="Run result"
      {...entrance}
      transition={{ duration: reduceMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="relative px-5 pb-6 pt-6 sm:px-8 sm:pb-8 sm:pt-8">
        <div
          className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${
            feedback?.tone === "gold"
              ? "from-amber-300/[0.1]"
              : feedback?.tone === "green"
                ? "from-lime-300/[0.08]"
                : feedback?.tone === "blue"
                  ? "from-sky-300/[0.08]"
                  : "from-white/[0.03]"
          } to-transparent`}
          aria-hidden="true"
        />

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: stagger, duration: reduceMotion ? 0 : 0.35 }}
        >
          <p className="eyebrow relative">Session complete</p>
          <h2 className="relative mt-3 text-lg font-medium tracking-[-0.02em] text-zinc-300 sm:text-xl">
            {title}
          </h2>
        </motion.div>

        <motion.p
          className="relative mt-4 font-mono text-5xl font-medium tracking-[-0.05em] text-white sm:text-6xl"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: stagger * 2, duration: reduceMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          {result}
        </motion.p>

        {feedback && (
          <motion.div
            className={`relative mt-5 inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] ${toneStyles[feedback.tone]}`}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: stagger * 3, duration: reduceMotion ? 0 : 0.3 }}
            role="status"
          >
            {feedback.tone === "gold" && <Trophy className="size-3.5" aria-hidden="true" />}
            {feedback.label}
          </motion.div>
        )}

        <motion.div
          className="relative mt-6 grid gap-3 sm:grid-cols-2"
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: stagger * 4, duration: reduceMotion ? 0 : 0.35 }}
        >
          <div className="rounded-[1.125rem] border border-white/[0.08] bg-white/[0.025] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
            <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-zinc-500">Personal best</p>
            <p className="mt-2 font-mono text-lg tracking-tight text-zinc-100">
              {displayedBest === null ? "—" : formatScore(gameId, displayedBest)}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {isNewPersonalBest
                ? previousBest === null
                  ? "First saved best"
                  : "Updated this run"
                : previousBest === null
                  ? "No prior best"
                  : "Unchanged this run"}
            </p>
          </div>

          <div className="rounded-[1.125rem] border border-white/[0.08] bg-white/[0.025] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
            <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-zinc-500">Global rank</p>
            <p className="mt-2 font-mono text-lg tracking-tight text-zinc-100">
              {rankLoading ? "…" : rank !== null ? `#${rank}` : "—"}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              {saveState === "saved"
                ? rank !== null
                  ? "All-time standings"
                  : "Rank updating…"
                : saveState === "guest"
                  ? "Log in to rank globally"
                  : saveState === "saving"
                    ? "Saving score…"
                    : "Available after save"}
            </p>
          </div>
        </motion.div>

        {showProgress && (
          <motion.div
            className={`relative mt-3 rounded-[1.125rem] border p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] ${
              isNewPersonalBest
                ? "border-lime-300/20 bg-lime-300/[0.05]"
                : "border-white/[0.08] bg-white/[0.02]"
            }`}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: stagger * 5, duration: reduceMotion ? 0 : 0.35 }}
          >
            <div className="grid grid-cols-3 gap-3 text-center sm:text-left">
              <div>
                <p className="text-[0.6875rem] uppercase tracking-[0.14em] text-zinc-500">Previous PB</p>
                <p className="mt-1.5 font-mono text-sm text-zinc-300">{formatScore(gameId, previousBest)}</p>
              </div>
              <div>
                <p className="text-[0.6875rem] uppercase tracking-[0.14em] text-zinc-500">Current</p>
                <p className="mt-1.5 font-mono text-sm text-zinc-100">{formatScore(gameId, score)}</p>
              </div>
              <div>
                <p className="text-[0.6875rem] uppercase tracking-[0.14em] text-zinc-500">
                  {improvedBy !== null && improvedBy > 0 ? "Improved by" : improvedBy === 0 ? "Difference" : "Behind by"}
                </p>
                <p className={`mt-1.5 font-mono text-sm ${improvedBy !== null && improvedBy > 0 ? "text-lime-300" : "text-zinc-300"}`}>
                  {deltaText}
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {saveState !== "idle" && (
          <div
            className={`relative mt-4 flex items-center gap-2 text-sm leading-6 ${
              saveState === "error" ? "text-red-300" : "text-zinc-500"
            }`}
            role={saveState === "error" ? "alert" : "status"}
          >
            {saveState === "saving" && <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />}
            {saveState === "saved" && <Cloud className="size-4 text-lime-300" aria-hidden="true" />}
            {saveState === "guest" && <HardDrive className="size-4" aria-hidden="true" />}
            {saveState === "error" && <AlertCircle className="size-4" aria-hidden="true" />}
            {saveState === "saving" && "Saving score…"}
            {saveState === "saved" && "Score saved"}
            {saveState === "guest" && "Guest score saved on this device. Log in to save online."}
            {saveState === "error" && (saveError ?? "Score could not be saved.")}
          </div>
        )}
      </div>

      <motion.div
        className="border-t border-white/[0.07] px-5 py-5 sm:px-8"
        initial={reduceMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: stagger * 6, duration: reduceMotion ? 0 : 0.3 }}
      >
        <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-zinc-500">
          Game statistics
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              className="rounded-[1rem] border border-white/[0.08] bg-[#0d0f13] p-3.5 sm:p-4"
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduceMotion ? 0 : 0.28 + index * 0.04, duration: 0.28 }}
            >
              <p className="text-[0.6875rem] tracking-wide text-zinc-500">{stat.label}</p>
              <p className="mt-1.5 font-mono text-sm tracking-tight text-zinc-100 sm:text-[0.95rem]">
                {stat.value}
              </p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="border-t border-white/[0.07] px-5 py-5 sm:px-8"
        initial={reduceMotion ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: stagger * 8, duration: reduceMotion ? 0 : 0.35 }}
      >
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => {
              getUiSoundController().play("button_press");
              onRestart();
            }}
            className="button-primary w-full"
          >
            <RotateCcw className="size-4" aria-hidden="true" /> Play again
          </button>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <Link href="/games" className="button-secondary w-full">
              <LayoutGrid className="size-4" aria-hidden="true" /> Games
            </Link>
            <Link href={leaderboardHref(gameId)} className="button-secondary w-full">
              <Trophy className="size-4" aria-hidden="true" /> Leaderboard
            </Link>
            <Link href="/profile" className="button-secondary w-full">
              <UserRound className="size-4" aria-hidden="true" /> Profile
            </Link>
          </div>
          <button type="button" onClick={share} className="button-secondary w-full">
            {shared ? <Check className="size-4 text-lime-300" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
            {shared ? "Challenge copied" : "Share result"}
          </button>
        </div>
      </motion.div>
    </motion.section>
  );
}
