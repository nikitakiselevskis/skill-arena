"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ResultSummary } from "@/components/result-summary";
import { useGameScore } from "@/hooks/use-game-score";

const DURATION_MS = 30000;

type Problem = {
  prompt: string;
  answer: number;
  choices: number[];
};

function buildProblem(): Problem {
  const kind = Math.floor(Math.random() * 3);
  let left = 0;
  let right = 0;
  let answer = 0;
  let prompt = "";

  if (kind === 0) {
    left = 2 + Math.floor(Math.random() * 48);
    right = 2 + Math.floor(Math.random() * 48);
    answer = left + right;
    prompt = `${left} + ${right}`;
  } else if (kind === 1) {
    left = 10 + Math.floor(Math.random() * 50);
    right = 1 + Math.floor(Math.random() * Math.min(20, left - 1));
    answer = left - right;
    prompt = `${left} − ${right}`;
  } else {
    left = 2 + Math.floor(Math.random() * 12);
    right = 2 + Math.floor(Math.random() * 12);
    answer = left * right;
    prompt = `${left} × ${right}`;
  }

  const choices = new Set<number>([answer]);
  while (choices.size < 4) {
    const offset = (Math.floor(Math.random() * 9) + 1) * (Math.random() > 0.5 ? 1 : -1);
    const candidate = answer + offset;
    if (candidate !== answer && candidate >= -20 && candidate <= 200) choices.add(candidate);
  }

  return {
    prompt,
    answer,
    choices: [...choices].sort(() => Math.random() - 0.5),
  };
}

export function QuickMathGame({ initialBest = null }: { initialBest?: number | null }) {
  const [phase, setPhase] = useState<"idle" | "playing" | "complete">("idle");
  const [problem, setProblem] = useState<Problem>(() => buildProblem());
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [remainingMs, setRemainingMs] = useState(DURATION_MS);
  const [locked, setLocked] = useState(false);
  const endsAtRef = useRef(0);
  const answeringRef = useRef(false);
  const correctRef = useRef(0);
  const incorrectRef = useRef(0);
  const { best, submit, saveState, saveError, resetSaveState, resultAttempt } = useGameScore("quick_math", "higher", initialBest);

  const finish = useCallback(() => {
    setPhase("complete");
    setLocked(true);
    const finalCorrect = correctRef.current;
    const finalIncorrect = incorrectRef.current;
    const totalAnswered = finalCorrect + finalIncorrect;
    void submit(finalCorrect, {
      correct: finalCorrect,
      incorrect: finalIncorrect,
      totalAnswered,
      accuracy: totalAnswered === 0 ? 0 : (finalCorrect / totalAnswered) * 100,
      durationMs: DURATION_MS,
    });
  }, [submit]);

  useEffect(() => {
    if (phase !== "playing") return;
    const tick = window.setInterval(() => {
      const left = Math.max(0, endsAtRef.current - Date.now());
      setRemainingMs(left);
      if (left <= 0) {
        window.clearInterval(tick);
        finish();
      }
    }, 50);
    return () => window.clearInterval(tick);
  }, [finish, phase]);

  function start() {
    resetSaveState();
    correctRef.current = 0;
    incorrectRef.current = 0;
    answeringRef.current = false;
    setCorrect(0);
    setIncorrect(0);
    setLocked(false);
    setProblem(buildProblem());
    endsAtRef.current = Date.now() + DURATION_MS;
    setRemainingMs(DURATION_MS);
    setPhase("playing");
  }

  const answer = useCallback((choice: number) => {
    if (phase !== "playing" || locked || answeringRef.current) return;
    const expired = endsAtRef.current > 0 && Date.now() >= endsAtRef.current;
    if (expired) {
      finish();
      return;
    }
    answeringRef.current = true;
    if (choice === problem.answer) {
      correctRef.current += 1;
      setCorrect(correctRef.current);
    } else {
      incorrectRef.current += 1;
      setIncorrect(incorrectRef.current);
    }
    setProblem(buildProblem());
    answeringRef.current = false;
  }, [finish, locked, phase, problem.answer]);

  function restart() {
    setPhase("idle");
    setProblem(buildProblem());
    setCorrect(0);
    setIncorrect(0);
    setRemainingMs(DURATION_MS);
    setLocked(false);
    answeringRef.current = false;
    resetSaveState();
  }

  const totalAnswered = correct + incorrect;
  const accuracy = totalAnswered === 0 ? 0 : (correct / totalAnswered) * 100;
  const secondsLeft = useMemo(() => (remainingMs / 1000).toFixed(1), [remainingMs]);

  if (phase === "complete") {
    const averageAnswerMs = totalAnswered > 0 ? DURATION_MS / totalAnswered : null;
    return (
      <ResultSummary
        gameId="quick_math"
        title="Quick Math complete"
        result={`${correct} correct`}
        score={correct}
        onRestart={restart}
        saveState={saveState}
        saveError={saveError}
        previousBest={resultAttempt?.previousBest ?? null}
        isNewPersonalBest={resultAttempt?.isNewPersonalBest ?? false}
        metrics={{
          accuracy,
          correct,
          incorrect,
        }}
        stats={[
          { label: "Correct", value: String(correct) },
          { label: "Wrong", value: String(incorrect) },
          { label: "Accuracy", value: `${accuracy.toFixed(1)}%` },
          {
            label: "Avg answer",
            value: averageAnswerMs === null ? "—" : `${Math.round(averageAnswerMs)} ms`,
          },
        ]}
      />
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500">
        <span>{phase === "playing" ? `${secondsLeft}s left` : "30-second sprint"}</span>
        <span>{best === null ? "No personal best yet" : `PB ${Math.round(best)} correct`}</span>
      </div>
      <div className="card rounded-[1.5rem] p-5 sm:p-8">
        {phase === "idle" ? (
          <div className="py-10 text-center">
            <h2 className="text-3xl font-semibold tracking-tight">Solve as many as you can</h2>
            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-zinc-500">
              Addition, subtraction, and multiplication for 30 seconds. Tap an answer to move on immediately. Only correct answers count toward your score.
            </p>
            <button type="button" onClick={start} className="button-primary mt-8">Start 30s round</button>
          </div>
        ) : (
          <>
            <div className="mb-8 flex items-center justify-between text-sm text-zinc-500">
              <span>Correct {correct}</span>
              <span className="font-mono text-zinc-300">{secondsLeft}s</span>
              <span>Misses {incorrect}</span>
            </div>
            <div className="mb-8 grid place-items-center rounded-[1.125rem] border border-white/[0.08] bg-black/20 px-4 py-14 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
              <p className="font-mono text-5xl font-medium tracking-tight sm:text-6xl">{problem.prompt}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {problem.choices.map((choice) => (
                <button
                  key={`${problem.prompt}-${choice}`}
                  type="button"
                  disabled={locked}
                  onClick={() => answer(choice)}
                  className="button-secondary min-h-16 text-lg font-semibold disabled:opacity-50"
                >
                  {choice}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
