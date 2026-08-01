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
        <span className="grid size-11 place-items-center rounded-[0.875rem] bg-white text-black shadow-[0_1px_0_rgba(255,255,255,0.55)_inset,0_10px_28px_rgba(255,255,255,0.1)]">
          <Zap className="size-5" fill="currentColor" />
        </span>
        <p className="eyebrow mt-8">Welcome back</p>
        <h1 className="heading-section mt-3.5 text-4xl">Return to the arena.</h1>
        <p className="lede mt-3 text-sm">Your scores, rankings, and challenges are waiting.</p>
        {!isSupabaseConfigured && (
          <p className="mt-6 rounded-[0.875rem] border border-amber-300/20 bg-amber-300/[0.06] p-3.5 text-sm leading-6 text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
            Authentication needs Supabase environment variables. See <code>.env.example</code>.
          </p>
        )}
        <AuthForm mode="login" next={params.next} initialError={params.error} />
      </div>
    </div>
  );
}
