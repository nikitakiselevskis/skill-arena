"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ResultSummary } from "@/components/result-summary";
import { useGameScore } from "@/hooks/use-game-score";
import { consistencyMs } from "@/lib/result-feedback";

const TOTAL_ROUNDS = 10;
type Phase = "idle" | "waiting" | "ready" | "between" | "complete";

export function MultiReactionGame({ initialBest = null }: { initialBest?: number | null }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [times, setTimes] = useState<number[]>([]);
  const [falseStarts, setFalseStarts] = useState(0);
  const [flashMessage, setFlashMessage] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readyAtRef = useRef(0);
  const { best, submit, saveState, saveError, resetSaveState, resultAttempt } = useGameScore("multi_reaction", "lower", initialBest);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const beginRound = useCallback(() => {
    clearTimer();
    setFlashMessage(null);
    setPhase("waiting");
    const delay = 1200 + Math.random() * 2800;
    timerRef.current = setTimeout(() => {
      readyAtRef.current = performance.now();
      setPhase("ready");
      timerRef.current = null;
    }, delay);
  }, [clearTimer]);

  function finish(nextTimes: number[], nextFalseStarts: number) {
    setPhase("complete");
    const average = nextTimes.reduce((sum, time) => sum + time, 0) / nextTimes.length;
    void submit(average, {
      times: nextTimes,
      fastest: Math.min(...nextTimes),
      slowest: Math.max(...nextTimes),
      falseStarts: nextFalseStarts,
      completedRounds: TOTAL_ROUNDS,
    });
  }

  function handleArenaClick() {
    if (phase === "idle") {
      beginRound();
      return;
    }
    if (phase === "between") {
      beginRound();
      return;
    }
    if (phase === "waiting") {
      clearTimer();
      const nextFalseStarts = falseStarts + 1;
      setFalseStarts(nextFalseStarts);
      setFlashMessage("False start — round restarted.");
      setPhase("between");
      return;
    }
    if (phase === "ready") {
      const elapsed = performance.now() - readyAtRef.current;
      const nextTimes = [...times, elapsed];
      setTimes(nextTimes);
      if (nextTimes.length === TOTAL_ROUNDS) {
        finish(nextTimes, falseStarts);
      } else {
        setFlashMessage(`${Math.round(elapsed)} ms`);
        setPhase("between");
      }
    }
  }

  function restart() {
    clearTimer();
    setTimes([]);
    setFalseStarts(0);
    setFlashMessage(null);
    setPhase("idle");
    resetSaveState();
  }

  const average = times.length ? times.reduce((sum, time) => sum + time, 0) / times.length : 0;
  const fastest = times.length ? Math.min(...times) : 0;
  const slowest = times.length ? Math.max(...times) : 0;
  const currentRound = Math.min(times.length + 1, TOTAL_ROUNDS);
  const spread = useMemo(() => consistencyMs(times), [times]);

  if (phase === "complete") {
    return (
      <ResultSummary
        gameId="multi_reaction"
        title="Multi Reaction complete"
        result={`${Math.round(average)} ms`}
        score={average}
        onRestart={restart}
        saveState={saveState}
        saveError={saveError}
        previousBest={resultAttempt?.previousBest ?? null}
        isNewPersonalBest={resultAttempt?.isNewPersonalBest ?? false}
        metrics={{
          fastestMs: times.length ? fastest : undefined,
          consistencyMs: spread ?? undefined,
          validRounds: times.length,
          totalRounds: TOTAL_ROUNDS,
          falseStarts,
        }}
        stats={[
          { label: "Average", value: `${Math.round(average)} ms` },
          { label: "Fastest", value: `${Math.round(fastest)} ms` },
          { label: "Slowest", value: `${Math.round(slowest)} ms` },
          { label: "Consistency", value: spread === null ? "—" : `±${Math.round(spread)} ms` },
        ]}
      />
    );
  }

  const copy = {
    idle: ["Ten clean starts.", "Click only after the arena turns green. A false start restarts the current round."],
    waiting: ["Wait for it", "Clicking now restarts this round."],
    ready: ["CLICK", "Go now."],
    between: [flashMessage ?? "Round ready", times.length < TOTAL_ROUNDS ? "Continue when ready." : ""],
  }[phase];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500">
        <span>Round {currentRound} of {TOTAL_ROUNDS}</span>
        <span>{best === null ? "No personal best yet" : `PB ${Math.round(best)} ms`}</span>
      </div>
      {phase === "idle" && (
        <div className="mb-4 rounded-[1.125rem] border border-white/[0.08] bg-white/[0.02] p-4 text-sm leading-6 text-zinc-400 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
          Complete {TOTAL_ROUNDS} valid reaction times. Clicking before the green signal counts as a false start and only restarts the current round.
        </div>
      )}
      <button
        type="button"
        onClick={handleArenaClick}
        aria-label={
          phase === "ready"
            ? "Signal ready. Click now."
            : phase === "waiting"
              ? "Waiting for signal. Do not click yet."
              : `${copy[0]}. ${copy[1]}`
        }
        className={`relative grid min-h-[360px] w-full place-items-center overflow-hidden rounded-[1.5rem] border shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition-[background-color,border-color,transform,box-shadow] duration-200 sm:min-h-[480px] ${
          phase === "ready"
            ? "scale-[1.01] border-lime-300/40 bg-lime-300 text-[#071006] shadow-[0_18px_48px_rgba(168,255,120,0.18)]"
            : phase === "waiting"
              ? "border-amber-200/15 bg-amber-100/[0.035]"
              : "border-white/[0.09] bg-[#101218]"
        }`}
      >
        <div className="relative px-5 text-center" aria-live="assertive">
          {phase === "waiting" && <span className="mx-auto mb-7 block size-3 animate-pulse-soft rounded-full bg-amber-200" aria-hidden="true" />}
          <span className="block text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">{copy[0]}</span>
          <span className={`mt-3 block text-sm ${phase === "ready" ? "text-black/60" : "text-zinc-400"}`}>{copy[1]}</span>
          {phase !== "idle" && (
            <span className={`mt-6 block text-xs uppercase tracking-[0.18em] ${phase === "ready" ? "text-black/50" : "text-zinc-500"}`}>
              False starts {falseStarts}
            </span>
          )}
        </div>
      </button>
      {times.length > 0 && (
        <div className="mt-4 flex gap-1.5" role="list" aria-label={`Round progress: ${times.length} of ${TOTAL_ROUNDS} complete`}>
          {Array.from({ length: TOTAL_ROUNDS }, (_, index) => (
            <span
              key={index}
              role="listitem"
              aria-label={index < times.length ? `Round ${index + 1} complete` : `Round ${index + 1} pending`}
              className={`h-1 flex-1 rounded-full ${index < times.length ? "bg-lime-300" : "bg-white/10"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
