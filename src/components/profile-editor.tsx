"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2, LoaderCircle } from "lucide-react";
import { updateProfileAction, type AuthActionState } from "@/app/auth/actions";
import { avatars, avatarKeys } from "@/lib/avatars";

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="button-primary mt-5 disabled:opacity-60">
      {pending && <LoaderCircle className="size-4 animate-spin" />} {pending ? "Saving…" : "Save profile"}
    </button>
  );
}

export function ProfileEditor({ displayName, avatarKey }: { displayName: string; avatarKey: string }) {
  const [state, action] = useActionState<AuthActionState, FormData>(updateProfileAction, {});

  return (
    <details className="card rounded-2xl">
      <summary className="cursor-pointer list-none px-5 py-4 text-sm font-medium text-zinc-300">Edit profile</summary>
      <form action={action} className="border-t border-white/[0.07] p-5">
        {state.error && <p role="alert" className="mb-4 text-sm text-red-300">{state.error}</p>}
        {state.success && <p role="status" className="mb-4 flex items-center gap-2 text-sm text-lime-300"><CheckCircle2 className="size-4" /> {state.success}</p>}
        <label className="block text-sm text-zinc-400">
          Display name
          <input name="displayName" required maxLength={40} defaultValue={displayName} className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.035] px-4 py-3 text-white outline-none focus:border-lime-300/50" />
        </label>
        <fieldset className="mt-5">
          <legend className="text-sm text-zinc-400">Avatar</legend>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {avatarKeys.map((key) => (
              <label key={key} className="cursor-pointer">
                <input type="radio" name="avatarKey" value={key} defaultChecked={avatarKey === key} className="peer sr-only" />
                <span className={`grid aspect-square place-items-center rounded-xl border border-white/10 bg-gradient-to-br text-xs font-semibold text-black peer-checked:border-white peer-checked:ring-2 peer-checked:ring-lime-300/50 ${avatars[key].gradient}`}>{avatars[key].glyph}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <SaveButton />
      </form>
    </details>
  );
}
