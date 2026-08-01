import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const destination = new URL("/profile", url.origin);

  if (code) {
    const supabase = await createClient();
    const { error } = supabase ? await supabase.auth.exchangeCodeForSession(code) : { error: new Error("Supabase is not configured.") };
    if (!error) return NextResponse.redirect(destination);
  }

  const login = new URL("/login", url.origin);
  login.searchParams.set("error", "The confirmation link is invalid or expired.");
  return NextResponse.redirect(login);
}
