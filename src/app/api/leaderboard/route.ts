import { NextResponse } from "next/server";
import { getLeaderboard } from "@/lib/supabase/queries";
import { isRankingPeriod, resolveGameId } from "@/lib/leaderboard";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const gameId = resolveGameId(params.get("game"));
  const period = params.get("period");
  const offset = Math.max(0, Number.parseInt(params.get("offset") ?? "0", 10) || 0);

  if (!gameId || !isRankingPeriod(period)) {
    return NextResponse.json({ error: "Invalid leaderboard filters." }, { status: 400 });
  }
  const result = await getLeaderboard(gameId, period, 20, Math.min(offset, 1000));
  return NextResponse.json(result, { status: result.error ? 503 : 200 });
}
