import { NextResponse } from "next/server";
import { scoreAttemptSchema } from "@/lib/score-validation";
import { createClient } from "@/lib/supabase/server";

function logAttemptError(scope: string, details: Record<string, unknown>) {
  if (process.env.NODE_ENV !== "production") {
    console.error(`[api/attempts] ${scope}`, details);
  }
}

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Score storage is not configured." }, { status: 503 });
  }

  const { data: { user }, error: authError } = await supabase.auth.getUser();
  if (authError) {
    logAttemptError("auth.getUser failed", { message: authError.message });
    return NextResponse.json({ error: authError.message }, { status: 401 });
  }
  if (!user) {
    return NextResponse.json({ error: "Log in to save scores online." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "The score payload is not valid JSON." }, { status: 400 });
  }

  const parsed = scoreAttemptSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid score.";
    logAttemptError("validation failed", { userId: user.id, message, issues: parsed.error.issues });
    return NextResponse.json({ error: message }, { status: 422 });
  }

  const attempt = parsed.data;
  const { error } = await supabase.from("game_attempts").insert({
    user_id: user.id,
    game: attempt.gameId,
    score: attempt.score,
    metadata: attempt.metadata,
    client_attempt_id: attempt.clientAttemptId,
  });

  if (error) {
    logAttemptError("insert failed", {
      userId: user.id,
      gameId: attempt.gameId,
      score: attempt.score,
      clientAttemptId: attempt.clientAttemptId,
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
    });

    if (error.code === "23505") {
      return NextResponse.json({ error: "This result was already saved." }, { status: 409 });
    }
    if (error.code === "P0001" || error.message.toLowerCase().includes("rate")) {
      return NextResponse.json(
        { error: "Scores are being submitted too quickly. Wait a moment." },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: error.message || "The score could not be saved. Try again." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      saved: true,
      gameId: attempt.gameId,
      score: attempt.score,
      clientAttemptId: attempt.clientAttemptId,
    },
    { status: 201 },
  );
}
