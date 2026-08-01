import type { Metadata } from "next";
import { Zap } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Log in", description: "Log in to your Pulse Arena account." };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="page-shell grid min-h-[78vh] place-items-center py-16">
      <div className="w-full max-w-md">
        <span className="grid size-11 place-items-center rounded-xl bg-white text-black"><Zap className="size-5" fill="currentColor" /></span>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.22em] text-lime-300">Welcome back</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">Return to the arena.</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-500">Your scores, rankings, and challenges are waiting.</p>
        {!isSupabaseConfigured && <p className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-3 text-sm text-amber-100">Authentication needs Supabase environment variables. See <code>.env.example</code>.</p>}
        <AuthForm mode="login" next={params.next} initialError={params.error} />
      </div>
    </div>
  );
}
