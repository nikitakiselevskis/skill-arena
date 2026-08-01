"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause } from "lucide-react";
import { ResultSummary } from "@/components/result-summary";
import { useGameScore } from "@/hooks/use-game-score";

type Phase = "idle" | "playing" | "between" | "complete";

export function TimingGame({ initialBest = null }: { initialBest?: number | null }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [position, setPosition] = useState(0);
  const [rounds, setRounds] = useState<number[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const positionRef = useRef(0);
  const directionRef = useRef(1);
  const speedRef = useRef(50);
  const { best, submit, saveState, saveError, resetSaveState, resultAttempt } = useGameScore("timing", "higher", initialBest);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  useEffect(() => stopAnimation, [stopAnimation]);

  const startRound = useCallback(() => {
    stopAnimation();
    positionRef.current = Math.random() > 0.5 ? 0 : 100;
    directionRef.current = positionRef.current === 0 ? 1 : -1;
    speedRef.current = 42 + Math.random() * 16;
    setPosition(positionRef.current);
    setPhase("playing");
    lastFrameRef.current = performance.now();
    function frame(timestamp: number) {
      const elapsed = Math.min((timestamp - lastFrameRef.current) / 1000, 0.05);
      lastFrameRef.current = timestamp;
      let next = positionRef.current + directionRef.current * speedRef.current * elapsed;
      if (next >= 100) {
        next = 100;
        directionRef.current = -1;
      } else if (next <= 0) {
        next = 0;
        directionRef.current = 1;
      }
      positionRef.current = next;
      setPosition(next);
      rafRef.current = requestAnimationFrame(frame);
    }
    rafRef.current = requestAnimationFrame(frame);
  }, [stopAnimation]);

  const stop = useCallback(() => {
    if (phase !== "playing") return;
    stopAnimation();
    const accuracy = Math.max(0, 100 - Math.abs(positionRef.current - 50) * 2);
    const next = [...rounds, accuracy];
    setRounds(next);
    if (next.length === 5) {
      const average = next.reduce((sum, value) => sum + value, 0) / next.length;
      void submit(average, { rounds: next, bestRound: Math.max(...next) });
      setPhase("complete");
    } else {
      setPhase("between");
    }
  }, [phase, rounds, stopAnimation, submit]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.code === "Space" && phase === "playing") {
        event.preventDefault();
        stop();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, stop]);

  function restart() {
    stopAnimation();
    setRounds([]);
    setPosition(0);
    setPhase("idle");
    resetSaveState();
  }

  const average = rounds.length ? rounds.reduce((sum, value) => sum + value, 0) / rounds.length : 0;
  const sessionBest = rounds.length ? Math.max(...rounds) : 0;

  if (phase === "complete") {
    const weakest = rounds.length ? Math.min(...rounds) : 0;
    return (
      <ResultSummary
        gameId="timing"
        title="Timing calibrated"
        result={`${average.toFixed(1)}%`}
        score={average}
        onRestart={restart}
        saveState={saveState}
        saveError={saveError}
        previousBest={resultAttempt?.previousBest ?? null}
        isNewPersonalBest={resultAttempt?.isNewPersonalBest ?? false}
        metrics={{ bestRound: sessionBest, accuracy: average }}
        stats={[
          { label: "Average", value: `${average.toFixed(1)}%` },
          { label: "Best round", value: `${sessionBest.toFixed(1)}%` },
          { label: "Weakest", value: `${weakest.toFixed(1)}%` },
          { label: "Center miss", value: `${((100 - sessionBest) / 2).toFixed(1)}%` },
        ]}
      />
    );
  }

  return (
    <div className="card rounded-[1.5rem] p-5 sm:p-8">
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>Round {Math.min(rounds.length + 1, 5)} of 5</span>
        <span>{best === null ? "Stop on center" : `PB ${best.toFixed(1)}%`}</span>
      </div>
      <div className="flex min-h-[380px] flex-col justify-center sm:min-h-[460px]">
        <div className="relative h-20">
          <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/10" />
          <div className="absolute left-1/2 top-1/2 h-16 w-[12%] min-w-12 -translate-x-1/2 -translate-y-1/2 rounded-lg border border-violet-300/25 bg-violet-300/[0.08]" />
          <div className="absolute left-1/2 top-1/2 h-20 w-px -translate-x-1/2 -translate-y-1/2 bg-violet-200/50" />
          <div
            className="absolute top-1/2 h-10 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_22px_rgba(255,255,255,0.3)]"
            style={{ left: `${position}%` }}
          />
        </div>
        <div className="mt-14 text-center">
          {phase === "idle" && <>
            <h2 className="text-3xl font-semibold tracking-tight">Find the perfect moment</h2>
            <p className="mt-3 text-sm text-zinc-500">Press Space or use the button to stop the marker.</p>
          </>}
          {phase === "playing" && <>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-violet-300">Marker active</p>
            <p className="mt-2 text-sm text-zinc-500">Focus on the center line.</p>
          </>}
          {phase === "between" && <>
            <p className="font-mono text-4xl font-medium">{rounds.at(-1)?.toFixed(1)}%</p>
            <p className="mt-2 text-sm text-zinc-500">{rounds.at(-1) === 100 ? "Perfect center." : "Reset your rhythm."}</p>
          </>}
          <button
            type="button"
            onClick={phase === "playing" ? stop : startRound}
            className={phase === "playing" ? "button-primary mt-7 min-w-36" : "button-secondary mt-7 min-w-36"}
          >
            {phase === "playing" && <Pause className="size-4" />}
            {phase === "idle" ? "Start timing" : phase === "playing" ? "Stop" : "Next round"}
          </button>
        </div>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: 5 }, (_, index) => (
          <span key={index} className={`h-1 flex-1 rounded-full ${index < rounds.length ? "bg-violet-300" : "bg-white/10"}`} />
        ))}
      </div>
    </div>
  );
}
