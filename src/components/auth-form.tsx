"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, LoaderCircle } from "lucide-react";
import { avatars, avatarKeys } from "@/lib/avatars";
import { loginAction, signupAction, type AuthActionState } from "@/app/auth/actions";

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="button-primary mt-2 w-full disabled:cursor-wait disabled:opacity-60">
      {pending ? <LoaderCircle className="size-4 animate-spin" /> : <ArrowRight className="size-4" />}
      {pending ? "Please wait…" : label}
    </button>
  );
}

export function AuthForm({
  mode,
  next = "/profile",
  initialError,
}: {
  mode: "login" | "signup";
  next?: string;
  initialError?: string;
}) {
  const action = mode === "login" ? loginAction : signupAction;
  const [state, formAction] = useActionState<AuthActionState, FormData>(action, initialError ? { error: initialError } : {});
  const signup = mode === "signup";

  return (
    <form action={formAction} className="mt-8 space-y-5">
      <input type="hidden" name="next" value={next} />
      {state.error && (
        <div role="alert" className="flex gap-3 rounded-xl border border-red-400/20 bg-red-400/[0.06] p-3 text-sm text-red-200">
          <AlertCircle className="mt-0.5 size-4 shrink-0" /> {state.error}
        </div>
      )}
      {state.success && (
        <div role="status" className="flex gap-3 rounded-xl border border-lime-300/20 bg-lime-300/[0.06] p-3 text-sm text-lime-100">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0" /> {state.success}
        </div>
      )}

      {signup && (
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm text-zinc-300">
            Username
            <input name="username" defaultValue={state.fields?.username} required minLength={3} maxLength={20} pattern="[A-Za-z0-9_]+" autoComplete="username" className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-white outline-none placeholder:text-zinc-500 focus:border-lime-300/50" placeholder="player_one" />
            <span className="mt-1.5 block text-xs text-zinc-500">3–20 letters, numbers, or _</span>
          </label>
          <label className="block text-sm text-zinc-300">
            Display name
            <input name="displayName" defaultValue={state.fields?.displayName} required maxLength={40} autoComplete="name" className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-white outline-none placeholder:text-zinc-500 focus:border-lime-300/50" placeholder="Player One" />
          </label>
        </div>
      )}

      <label className="block text-sm text-zinc-300">
        Email
        <input type="email" name="email" defaultValue={state.fields?.email} required autoComplete="email" className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-white outline-none placeholder:text-zinc-500 focus:border-lime-300/50" placeholder="you@example.com" />
      </label>
      <label className="block text-sm text-zinc-300">
        Password
        <input type="password" name="password" required minLength={signup ? 8 : 1} maxLength={72} autoComplete={signup ? "new-password" : "current-password"} className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-white outline-none placeholder:text-zinc-500 focus:border-lime-300/50" placeholder={signup ? "At least 8 characters" : "Your password"} />
      </label>

      {signup && (
        <fieldset>
          <legend className="text-sm text-zinc-300">Choose your arena mark</legend>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {avatarKeys.map((key) => (
              <label key={key} className="cursor-pointer">
                <input type="radio" name="avatarKey" value={key} defaultChecked={(state.fields?.avatarKey ?? "nova") === key} className="peer sr-only" />
                <span className={`grid aspect-square place-items-center rounded-xl border border-white/10 bg-gradient-to-br font-semibold text-black transition peer-checked:border-white peer-checked:ring-2 peer-checked:ring-lime-300/50 ${avatars[key].gradient}`}>
                  {avatars[key].glyph}
                </span>
                <span className="mt-1 block text-center text-[10px] text-zinc-500">{avatars[key].label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <SubmitButton label={signup ? "Create account" : "Log in"} />
      <p className="text-center text-sm text-zinc-500">
        {signup ? "Already competing?" : "New to the arena?"}{" "}
        <Link href={signup ? "/login" : "/signup"} className="text-zinc-200 hover:text-white">
          {signup ? "Log in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
