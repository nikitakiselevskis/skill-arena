import type { Metadata } from "next";
import { ShieldCheck } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Sign up", description: "Create your Pulse Arena competitor profile." };

export default function SignupPage() {
  return (
    <div className="page-shell grid min-h-[78vh] place-items-center py-16">
      <div className="w-full max-w-xl">
        <span className="grid size-11 place-items-center rounded-[0.875rem] border border-lime-300/20 bg-lime-300/[0.06] text-lime-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <ShieldCheck className="size-5" />
        </span>
        <p className="eyebrow mt-8">Create competitor</p>
        <h1 className="heading-section mt-3.5 text-4xl">Claim your identity.</h1>
        <p className="lede mt-3 text-sm">One profile for every score, rank, and challenge.</p>
        {!isSupabaseConfigured && (
          <p className="mt-6 rounded-[0.875rem] border border-amber-300/20 bg-amber-300/[0.06] p-3.5 text-sm leading-6 text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
            Authentication needs Supabase environment variables. See <code>.env.example</code>.
          </p>
        )}
        <AuthForm mode="signup" />
      </div>
    </div>
  );
}
