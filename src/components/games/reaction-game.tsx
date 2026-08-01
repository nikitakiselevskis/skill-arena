"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGameScore } from "@/hooks/use-game-score";
import { ResultSummary } from "@/components/result-summary";
import { consistencyMs } from "@/lib/result-feedback";

type Phase = "idle" | "waiting" | "ready" | "between" | "complete";

export function ReactionGame({ initialBest = null }: { initialBest?: number | null }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [rounds, setRounds] = useState<(number | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readyAtRef = useRef(0);
  const { best, submit, saveState, saveError, resetSaveState, resultAttempt } = useGameScore("reaction", "lower", initialBest);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => clearTimer, [clearTimer]);

  const beginRound = useCallback(() => {
    clearTimer();
    setPhase("waiting");
    const delay = 1500 + Math.random() * 3000;
    timerRef.current = setTimeout(() => {
      readyAtRef.current = performance.now();
      setPhase("ready");
      timerRef.current = null;
    }, delay);
  }, [clearTimer]);

  function recordRound(value: number | null) {
    const next = [...rounds, value];
    setRounds(next);
    if (next.length === 5) {
      setPhase("complete");
      const valid = next.filter((item): item is number => item !== null);
      if (valid.length) {
        const average = valid.reduce((sum, item) => sum + item, 0) / valid.length;
        void submit(average, {
          rounds: next,
          validRounds: valid.length,
          bestRound: Math.min(...valid),
        });
      } else {
        resetSaveState();
      }
    } else {
      setPhase("between");
    }
  }

  function handleArenaClick() {
    if (phase === "idle" || phase === "between") {
      beginRound();
    } else if (phase === "waiting") {
      clearTimer();
      recordRound(null);
    } else if (phase === "ready") {
      recordRound(performance.now() - readyAtRef.current);
    }
  }

  function restart() {
    clearTimer();
    setRounds([]);
    setPhase("idle");
    resetSaveState();
  }

  const valid = rounds.filter((item): item is number => item !== null);
  const average = valid.length ? valid.reduce((sum, item) => sum + item, 0) / valid.length : 0;
  const sessionBest = valid.length ? Math.min(...valid) : 0;
  const sessionSlowest = valid.length ? Math.max(...valid) : 0;
  const spread = useMemo(() => {
    const values = rounds.filter((item): item is number => item !== null);
    return consistencyMs(values);
  }, [rounds]);

  if (phase === "complete") {
    return (
      <ResultSummary
        gameId="reaction"
        title={valid.length ? "Reaction measured" : "All five were false starts"}
        result={valid.length ? `${Math.round(average)} ms` : "No score"}
        score={average}
        onRestart={restart}
        saveState={saveState}
        saveError={saveError}
        previousBest={resultAttempt?.previousBest ?? null}
        isNewPersonalBest={resultAttempt?.isNewPersonalBest ?? false}
        metrics={{
          fastestMs: valid.length ? sessionBest : undefined,
          consistencyMs: spread ?? undefined,
          validRounds: valid.length,
          totalRounds: 5,
        }}
        stats={[
          { label: "Average", value: valid.length ? `${Math.round(average)} ms` : "—" },
          { label: "Fastest", value: valid.length ? `${Math.round(sessionBest)} ms` : "—" },
          { label: "Slowest", value: valid.length ? `${Math.round(sessionSlowest)} ms` : "—" },
          { label: "Consistency", value: spread === null ? "—" : `±${Math.round(spread)} ms` },
        ]}
      />
    );
  }

  const copy = {
    idle: ["Ready to test your reflexes?", "Press start. Wait for the signal."],
    waiting: ["Wait for it", "Clicking now is a false start."],
    ready: ["CLICK", "Go now."],
    between: [
      rounds.at(-1) === null ? "False start" : `${Math.round(rounds.at(-1) as number)} ms`,
      rounds.length < 5 ? "Continue when ready." : "",
    ],
  }[phase];

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500">
        <span>Round {Math.min(rounds.length + 1, 5)} of 5</span>
        <span>{best === null ? "No personal best yet" : `PB ${Math.round(best)} ms`}</span>
      </div>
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
        </div>
      </button>
      {rounds.length > 0 && (
        <div className="mt-4 flex gap-2" role="list" aria-label={`Round progress: ${rounds.length} of 5 complete`}>
          {Array.from({ length: 5 }, (_, index) => {
            const value = rounds[index];
            const label = value === undefined
              ? `Round ${index + 1} pending`
              : value === null
                ? `Round ${index + 1} false start`
                : `Round ${index + 1} ${Math.round(value)} milliseconds`;
            return (
              <span
                key={index}
                role="listitem"
                aria-label={label}
                className={`h-1 flex-1 rounded-full ${index < rounds.length ? (rounds[index] === null ? "bg-red-400" : "bg-lime-300") : "bg-white/10"}`}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
