"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useGameScore } from "@/hooks/use-game-score";
import { ResultSummary } from "@/components/result-summary";

type Phase = "idle" | "waiting" | "ready" | "between" | "complete";

export function ReactionGame({ initialBest = null }: { initialBest?: number | null }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [rounds, setRounds] = useState<(number | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const readyAtRef = useRef(0);
  const { best, submit, saveState, saveError, resetSaveState } = useGameScore("reaction", "lower", initialBest);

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

  if (phase === "complete") {
    return (
      <ResultSummary
        title={valid.length ? "Reaction measured" : "All five were false starts"}
        result={valid.length ? `${Math.round(average)} ms` : "No score"}
        game="Reaction"
        onRestart={restart}
        saveState={saveState}
        saveError={saveError}
        stats={[
          { label: "Best round", value: valid.length ? `${Math.round(sessionBest)} ms` : "—" },
          { label: "Valid rounds", value: `${valid.length} / 5` },
          { label: "Personal best", value: best === null ? "First run" : `${Math.round(best)} ms` },
          ...rounds.map((round, index) => ({
            label: `Round ${index + 1}`,
            value: round === null ? "False start" : `${Math.round(round)} ms`,
          })),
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
        className={`relative grid min-h-[420px] w-full place-items-center overflow-hidden rounded-2xl border transition-colors sm:min-h-[500px] ${
          phase === "ready"
            ? "border-lime-300/40 bg-lime-300 text-[#071006]"
            : phase === "waiting"
              ? "border-amber-200/15 bg-amber-100/[0.035]"
              : "border-white/[0.09] bg-[#101218]"
        }`}
      >
        <div className="relative px-5 text-center">
          {phase === "waiting" && <span className="mx-auto mb-7 block size-3 animate-pulse-soft rounded-full bg-amber-200" />}
          <span className="block text-3xl font-semibold tracking-[-0.04em] sm:text-5xl">{copy[0]}</span>
          <span className={`mt-3 block text-sm ${phase === "ready" ? "text-black/60" : "text-zinc-500"}`}>{copy[1]}</span>
        </div>
      </button>
      {rounds.length > 0 && (
        <div className="mt-4 flex gap-2" aria-label="Round progress">
          {Array.from({ length: 5 }, (_, index) => (
            <span key={index} className={`h-1 flex-1 rounded-full ${index < rounds.length ? (rounds[index] === null ? "bg-red-400" : "bg-lime-300") : "bg-white/10"}`} />
          ))}
        </div>
      )}
    </div>
  );
}
