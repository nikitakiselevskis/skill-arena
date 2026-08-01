import "server-only";

import { gameIds, type GameId } from "@/lib/data";
import type { LeaderboardRow, RankingPeriod } from "@/lib/leaderboard";
import { createClient } from "@/lib/supabase/server";

export async function getPersonalBest(gameId: GameId) {
  const supabase = await createClient();
  if (!supabase) return null;
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from("personal_bests")
    .select("score")
    .eq("user_id", user.id)
    .eq("game", gameId)
    .maybeSingle();
  return data ? Number(data.score) : null;
}

export async function getLeaderboard(
  gameId: GameId,
  period: RankingPeriod,
  limit = 20,
  offset = 0,
): Promise<{ rows: LeaderboardRow[]; hasMore: boolean; error?: string }> {
  const supabase = await createClient();
  if (!supabase) return { rows: [], hasMore: false, error: "Connect Supabase to load live rankings." };
  const databasePeriod = period === "all" ? "all_time" : period;
  const [{ data, error }, { data: ownData }] = await Promise.all([
    supabase.rpc("get_leaderboard", {
    p_game: gameId,
    p_period: databasePeriod,
    p_limit: limit,
    p_offset: offset,
    }),
    supabase.rpc("get_user_rank", {
      p_game: gameId,
      p_period: databasePeriod,
      p_user_id: null,
    }),
  ]);
  if (error) return { rows: [], hasMore: false, error: "Leaderboard data is temporarily unavailable." };

  const pageRows = (data ?? []) as Array<Record<string, unknown>>;
  const ownRows = (ownData ?? []) as Array<Record<string, unknown>>;
  const raw = [...pageRows];
  const own = ownRows[0];
  if (own && !raw.some((row) => row.user_id === own.user_id)) raw.push(own);
  const totalCount = Number(pageRows[0]?.total_count ?? own?.total_count ?? 0);
  return {
    rows: raw.map((row) => ({
      position: Number(row.rank_position),
      userId: String(row.user_id),
      username: String(row.username),
      displayName: String(row.display_name),
      avatarKey: String(row.avatar_key),
      score: Number(row.score),
      achievedAt: String(row.achieved_at),
      isCurrentUser: Boolean(row.is_current_user),
    })),
    hasMore: offset + limit < totalCount,
  };
}

export type ArenaProfile = {
  id: string;
  username: string;
  displayName: string;
  avatarKey: string;
  createdAt: string;
};

export type BestScore = {
  gameId: GameId;
  score: number;
  achievedAt: string;
};

export type RecentAttempt = {
  id: string;
  gameId: GameId;
  score: number;
  createdAt: string;
};

export async function getProfileData(username?: string) {
  const supabase = await createClient();
  if (!supabase) return { profile: null, bests: [] as BestScore[], attempts: [] as RecentAttempt[], totalGames: 0, ranks: {} as Partial<Record<GameId, number>>, error: "Connect Supabase to load profiles." };

  let userId: string | null = null;
  if (username) {
    const { data } = await supabase.from("profiles").select("id").ilike("username", username).maybeSingle();
    userId = data?.id ?? null;
  } else {
    const { data } = await supabase.auth.getUser();
    userId = data.user?.id ?? null;
  }
  if (!userId) return { profile: null, bests: [] as BestScore[], attempts: [] as RecentAttempt[], totalGames: 0, ranks: {} as Partial<Record<GameId, number>> };

  const [profileResult, bestResult, attemptsResult, countResult, ...rankResults] = await Promise.all([
    supabase.from("profiles").select("id, username, display_name, avatar_key, created_at").eq("id", userId).maybeSingle(),
    supabase.from("personal_bests").select("game, score, achieved_at").eq("user_id", userId),
    supabase.from("game_attempts").select("id, game, score, created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
    supabase.rpc("get_profile_attempt_count", { p_user_id: userId }),
    ...gameIds.map((gameId) => supabase.rpc("get_user_rank", {
      p_game: gameId,
      p_period: "all_time",
      p_user_id: userId,
    })),
  ]);

  const row = profileResult.data;
  const profile: ArenaProfile | null = row ? {
    id: String(row.id),
    username: String(row.username),
    displayName: String(row.display_name),
    avatarKey: String(row.avatar_key),
    createdAt: String(row.created_at),
  } : null;
  const bests: BestScore[] = (bestResult.data ?? []).map((best) => ({
    gameId: best.game as GameId,
    score: Number(best.score),
    achievedAt: String(best.achieved_at),
  }));
  const attempts: RecentAttempt[] = (attemptsResult.data ?? []).map((attempt) => ({
    id: String(attempt.id),
    gameId: attempt.game as GameId,
    score: Number(attempt.score),
    createdAt: String(attempt.created_at),
  }));
  const ranks = Object.fromEntries(gameIds.flatMap((gameId, index) => {
    const row = (rankResults[index].data as Array<Record<string, unknown>> | null)?.[0];
    return row ? [[gameId, Number(row.rank_position)]] : [];
  })) as Partial<Record<GameId, number>>;

  return { profile, bests, attempts, totalGames: Number(countResult.data ?? 0), ranks };
}
