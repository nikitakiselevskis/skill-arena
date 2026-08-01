"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { avatarKeys } from "@/lib/avatars";
import { createClient } from "@/lib/supabase/server";

export type AuthActionState = {
  error?: string;
  success?: string;
  fields?: { email?: string; username?: string; displayName?: string; avatarKey?: string };
};

const emailSchema = z.string().trim().email("Enter a valid email address.");
const passwordSchema = z.string().min(8, "Password must be at least 8 characters.").max(72, "Password is too long.");
const usernameSchema = z.string().trim().toLowerCase().regex(/^[a-z0-9_]{3,20}$/, "Use 3–20 letters, numbers, or underscores.");

export async function loginAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/profile");
  const parsed = z.object({ email: emailSchema, password: z.string().min(1, "Enter your password.") }).safeParse({ email, password });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, fields: { email } };

  const supabase = await createClient();
  if (!supabase) return { error: "Authentication is not configured yet.", fields: { email } };
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: error.message === "Invalid login credentials" ? "Incorrect email or password." : error.message, fields: { email } };

  redirect(next.startsWith("/") && !next.startsWith("//") ? next : "/profile");
}

export async function signupAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const values = {
    email: String(formData.get("email") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
    username: String(formData.get("username") ?? "").trim().toLowerCase(),
    displayName: String(formData.get("displayName") ?? "").trim(),
    avatarKey: String(formData.get("avatarKey") ?? "nova"),
  };
  const schema = z.object({
    email: emailSchema,
    password: passwordSchema,
    username: usernameSchema,
    displayName: z.string().min(1, "Enter a display name.").max(40, "Display name must be 40 characters or fewer."),
    avatarKey: z.enum(avatarKeys),
  });
  const parsed = schema.safeParse(values);
  const fields = { email: values.email, username: values.username, displayName: values.displayName, avatarKey: values.avatarKey };
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, fields };

  const supabase = await createClient();
  if (!supabase) return { error: "Authentication is not configured yet.", fields };
  const headerStore = await headers();
  const origin = headerStore.get("origin") ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/confirm`,
      data: {
        username: parsed.data.username,
        display_name: parsed.data.displayName,
        avatar_key: parsed.data.avatarKey,
      },
    },
  });

  if (error) {
    const message = error.message.toLowerCase().includes("database")
      ? "That username is unavailable. Try another."
      : error.message;
    return { error: message, fields };
  }
  if (!data.session) {
    return { success: "Account created. Check your email to confirm your address, then log in.", fields: { email: values.email } };
  }
  redirect("/profile");
}

export async function logoutAction() {
  const supabase = await createClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}

export async function updateProfileAction(_state: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const values = {
    displayName: String(formData.get("displayName") ?? "").trim(),
    avatarKey: String(formData.get("avatarKey") ?? "nova"),
  };
  const parsed = z.object({
    displayName: z.string().min(1, "Enter a display name.").max(40, "Display name must be 40 characters or fewer."),
    avatarKey: z.enum(avatarKeys),
  }).safeParse(values);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  if (!supabase) return { error: "Profile storage is not configured." };
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Your session expired. Log in again." };
  const { error } = await supabase
    .from("profiles")
    .update({ display_name: parsed.data.displayName, avatar_key: parsed.data.avatarKey })
    .eq("id", user.id);
  if (error) return { error: error.message };
  revalidatePath("/profile");
  revalidatePath("/profile/[username]", "page");
  return { success: "Profile updated." };
}
