"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getSiteUrl, safeNextPath } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";

export type SignInState =
  | { status: "idle" }
  | { status: "sent"; email: string }
  | { status: "error"; message: string; email?: string };

const signInSchema = z.object({ email: z.email("Enter a valid email address.").trim().toLowerCase() });

/** Passwordless sign-in: emails a magic link (Supabase creates the account on first use). */
export async function signInWithEmail(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = signInSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0].message };

  const next = safeNextPath(formData.get("next"));
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: parsed.data.email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: `${getSiteUrl()}/auth/confirm?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    console.error("[auth] signInWithOtp failed", error.status, error.code);
    const message =
      error.status === 429
        ? "Too many sign-in attempts. Please wait a minute and try again."
        : "We couldn’t send your sign-in link. Please try again.";
    return { status: "error", message, email: parsed.data.email };
  }
  return { status: "sent", email: parsed.data.email };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
