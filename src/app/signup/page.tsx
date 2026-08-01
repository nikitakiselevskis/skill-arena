import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Sign up", description: "Create your Pulse Arena competitor profile." };

export default function SignupPage() {
  return (
    <div className="page-shell grid min-h-[78vh] place-items-center py-16">
      <div className="w-full max-w-xl">
        <span className="grid size-11 place-items-center rounded-xl border border-lime-300/20 bg-lime-300/[0.06] text-lime-300"><ShieldCheck className="size-5" /></span>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.22em] text-lime-300">Create competitor</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em]">Claim your identity.</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-500">One profile for every score, rank, and challenge.</p>
        {!isSupabaseConfigured && <p className="mt-6 rounded-xl border border-amber-300/20 bg-amber-300/[0.06] p-3 text-sm text-amber-100">Authentication needs Supabase environment variables. See <code>.env.example</code>.</p>}
        <AuthForm mode="signup" />
      </div>
    </div>
  );
}
