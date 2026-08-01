import { z } from "zod";

const clientAttemptId = z.string().uuid();

const reactionAttempt = z.object({
  gameId: z.literal("reaction"),
  clientAttemptId,
  score: z.number().finite().min(80).max(5000),
  metadata: z.object({
    rounds: z.array(z.number().finite().min(80).max(5000).nullable()).length(5),
    validRounds: z.number().int().min(1).max(5),
    bestRound: z.number().finite().min(80).max(5000),
  }),
}).superRefine((value, context) => {
  const valid = value.metadata.rounds.filter((round): round is number => round !== null);
  const average = valid.reduce((sum, round) => sum + round, 0) / valid.length;
  if (valid.length !== value.metadata.validRounds || Math.abs(average - value.score) > 1) {
    context.addIssue({ code: "custom", message: "Reaction result does not match its rounds." });
  }
});

const aimAttempt = z.object({
  gameId: z.literal("aim"),
  clientAttemptId,
  score: z.number().finite().min(1000).max(120000),
  metadata: z.object({
    hits: z.literal(20),
    misses: z.number().int().min(0).max(500),
    accuracy: z.number().finite().min(0).max(100),
    averagePerTarget: z.number().finite().min(50).max(6000),
  }),
}).superRefine((value, context) => {
  const expectedAccuracy = 20 / (20 + value.metadata.misses) * 100;
  if (Math.abs(value.score / 20 - value.metadata.averagePerTarget) > 1 || Math.abs(expectedAccuracy - value.metadata.accuracy) > 0.2) {
    context.addIssue({ code: "custom", message: "Aim result metadata is inconsistent." });
  }
});

const timingAttempt = z.object({
  gameId: z.literal("timing"),
  clientAttemptId,
  score: z.number().finite().min(0).max(100),
  metadata: z.object({
    rounds: z.array(z.number().finite().min(0).max(100)).length(5),
    bestRound: z.number().finite().min(0).max(100),
  }),
}).superRefine((value, context) => {
  const average = value.metadata.rounds.reduce((sum, round) => sum + round, 0) / 5;
  if (Math.abs(average - value.score) > 0.1 || Math.abs(Math.max(...value.metadata.rounds) - value.metadata.bestRound) > 0.1) {
    context.addIssue({ code: "custom", message: "Timing result does not match its rounds." });
  }
});

const multiReactionAttempt = z.object({
  gameId: z.literal("multi_reaction"),
  clientAttemptId,
  score: z.number().finite().min(80).max(5000),
  metadata: z.object({
    times: z.array(z.number().finite().min(80).max(5000)).length(10),
    fastest: z.number().finite().min(80).max(5000),
    slowest: z.number().finite().min(80).max(5000),
    falseStarts: z.number().int().min(0).max(200),
    completedRounds: z.literal(10),
  }),
}).superRefine((value, context) => {
  const average = value.metadata.times.reduce((sum, time) => sum + time, 0) / value.metadata.times.length;
  const fastest = Math.min(...value.metadata.times);
  const slowest = Math.max(...value.metadata.times);
  if (
    Math.abs(average - value.score) > 1
    || Math.abs(fastest - value.metadata.fastest) > 0.01
    || Math.abs(slowest - value.metadata.slowest) > 0.01
  ) {
    context.addIssue({ code: "custom", message: "Multi Reaction result does not match its times." });
  }
});

const simonAttempt = z.object({
  gameId: z.literal("simon"),
  clientAttemptId,
  score: z.number().int().min(0).max(64),
  metadata: z.object({
    highestLevel: z.number().int().min(0).max(64),
    totalCorrectInputs: z.number().int().min(0).max(2080),
    durationMs: z.number().finite().min(0).max(600000),
  }),
}).superRefine((value, context) => {
  const expectedInputs = (value.metadata.highestLevel * (value.metadata.highestLevel + 1)) / 2;
  if (
    value.score !== value.metadata.highestLevel
    || value.metadata.totalCorrectInputs < expectedInputs
    || value.metadata.totalCorrectInputs > expectedInputs + value.metadata.highestLevel
  ) {
    context.addIssue({ code: "custom", message: "Simon result metadata is inconsistent." });
  }
});

const quickMathAttempt = z.object({
  gameId: z.literal("quick_math"),
  clientAttemptId,
  score: z.number().int().min(0).max(60),
  metadata: z.object({
    correct: z.number().int().min(0).max(60),
    incorrect: z.number().int().min(0).max(60),
    totalAnswered: z.number().int().min(0).max(120),
    accuracy: z.number().finite().min(0).max(100),
    durationMs: z.number().finite().min(25000).max(35000),
  }),
}).superRefine((value, context) => {
  const total = value.metadata.correct + value.metadata.incorrect;
  const expectedAccuracy = total === 0 ? 0 : (value.metadata.correct / total) * 100;
  if (
    value.score !== value.metadata.correct
    || value.metadata.totalAnswered !== total
    || Math.abs(expectedAccuracy - value.metadata.accuracy) > 0.2
  ) {
    context.addIssue({ code: "custom", message: "Quick Math result metadata is inconsistent." });
  }
});

export const scoreAttemptSchema = z.discriminatedUnion("gameId", [
  reactionAttempt,
  aimAttempt,
  timingAttempt,
  multiReactionAttempt,
  simonAttempt,
  quickMathAttempt,
]);

export type ScoreAttempt = z.infer<typeof scoreAttemptSchema>;
