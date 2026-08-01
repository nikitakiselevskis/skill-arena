import "server-only";

import { gameIds, type GameId } from "@/lib/data";
import type { LeaderboardRow, RankingPeriod } from "@/lib/leaderboard";
import { createClient, getCurrentUser } from "@/lib/supabase/server";

function mapLeaderboardRows(raw: Array<Record<string, unknown>>): LeaderboardRow[] {
  return raw.map((row) => ({
    position: Number(row.rank_position),
    userId: String(row.user_id),
    username: String(row.username),
    displayName: String(row.display_name),
    avatarKey: String(row.avatar_key),
    score: Number(row.score),
    achievedAt: String(row.achieved_at),
    isCurrentUser: Boolean(row.is_current_user),
  }));
}

export async function getPersonalBest(gameId: GameId) {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!supabase || !user) return null;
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
  const user = await getCurrentUser();

  const boardPromise = supabase.rpc("get_leaderboard", {
    p_game: gameId,
    p_period: databasePeriod,
    p_limit: limit,
    p_offset: offset,
  });

  const ownPromise = user
    ? supabase.rpc("get_user_rank", {
      p_game: gameId,
      p_period: databasePeriod,
      p_user_id: user.id,
    })
    : Promise.resolve({ data: null, error: null });

  const [{ data, error }, { data: ownData }] = await Promise.all([boardPromise, ownPromise]);
  if (error) return { rows: [], hasMore: false, error: "Leaderboard data is temporarily unavailable." };

  const pageRows = (data ?? []) as Array<Record<string, unknown>>;
  const ownRows = (ownData ?? []) as Array<Record<string, unknown>>;
  const raw = [...pageRows];
  const own = ownRows[0];
  if (own && !raw.some((row) => row.user_id === own.user_id)) raw.push(own);
  const totalCount = Number(pageRows[0]?.total_count ?? own?.total_count ?? 0);

  return {
    rows: mapLeaderboardRows(raw),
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
  if (!supabase) {
    return {
      profile: null,
      bests: [] as BestScore[],
      attempts: [] as RecentAttempt[],
      totalGames: 0,
      ranks: {} as Partial<Record<GameId, number>>,
      error: "Connect Supabase to load profiles.",
    };
  }

  let profileRow: {
    id: string;
    username: string;
    display_name: string;
    avatar_key: string;
    created_at: string;
  } | null = null;

  if (username) {
    const { data } = await supabase
      .from("profiles")
      .select("id, username, display_name, avatar_key, created_at")
      .ilike("username", username)
      .maybeSingle();
    profileRow = data;
  } else {
    const user = await getCurrentUser();
    if (!user) {
      return {
        profile: null,
        bests: [] as BestScore[],
        attempts: [] as RecentAttempt[],
        totalGames: 0,
        ranks: {} as Partial<Record<GameId, number>>,
      };
    }
    const { data } = await supabase
      .from("profiles")
      .select("id, username, display_name, avatar_key, created_at")
      .eq("id", user.id)
      .maybeSingle();
    profileRow = data;
  }

  if (!profileRow) {
    return {
      profile: null,
      bests: [] as BestScore[],
      attempts: [] as RecentAttempt[],
      totalGames: 0,
      ranks: {} as Partial<Record<GameId, number>>,
    };
  }

  const userId = profileRow.id;
  const [bestResult, attemptsResult, countResult, ranksResult] = await Promise.all([
    supabase.from("personal_bests").select("game, score, achieved_at").eq("user_id", userId),
    supabase
      .from("game_attempts")
      .select("id, game, score, created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase.rpc("get_profile_attempt_count", { p_user_id: userId }),
    supabase.rpc("get_user_ranks", { p_user_id: userId, p_period: "all_time" }),
  ]);

  const profile: ArenaProfile = {
    id: String(profileRow.id),
    username: String(profileRow.username),
    displayName: String(profileRow.display_name),
    avatarKey: String(profileRow.avatar_key),
    createdAt: String(profileRow.created_at),
  };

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

  let ranks: Partial<Record<GameId, number>> = {};
  if (!ranksResult.error && ranksResult.data) {
    ranks = Object.fromEntries(
      (ranksResult.data as Array<Record<string, unknown>>).flatMap((row) => {
        const gameId = String(row.game);
        if (!(gameIds as string[]).includes(gameId)) return [];
        return [[gameId as GameId, Number(row.rank_position)]];
      }),
    );
  } else {
    // Fallback for databases that have not applied the production migration yet.
    const fallback = await Promise.all(
      gameIds.map((gameId) =>
        supabase.rpc("get_user_rank", {
          p_game: gameId,
          p_period: "all_time",
          p_user_id: userId,
        }),
      ),
    );
    ranks = Object.fromEntries(
      gameIds.flatMap((gameId, index) => {
        const row = (fallback[index].data as Array<Record<string, unknown>> | null)?.[0];
        return row ? [[gameId, Number(row.rank_position)]] : [];
      }),
    );
  }

  return { profile, bests, attempts, totalGames: Number(countResult.data ?? 0), ranks };
}
