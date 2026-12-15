"use server";

import ScopingAlertEmail from "@/emails/scoping-alert";
import ScopingReceivedEmail from "@/emails/scoping-received";
import { serverEnv } from "@/lib/env";
import { sendEmailSafely } from "@/lib/email/send";
import { getSiteUrl } from "@/lib/site-url";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { fieldErrors, scopingSchema, type ScopingFieldErrors, type ScopingInput } from "./schema";

export type ScopingState =
  | { status: "idle" }
  | { status: "success"; data: ScopingInput }
  | { status: "error"; message?: string; fieldErrors?: ScopingFieldErrors };

const RATE_LIMIT = { max: 3, windowMinutes: 15 };

export async function submitScopingRequest(_prev: ScopingState, formData: FormData): Promise<ScopingState> {
  const parsed = scopingSchema.safeParse({
    email: formData.get("email"),
    company: formData.get("company"),
    focusArea: formData.get("focusArea"),
  });
  if (!parsed.success) return { status: "error", fieldErrors: fieldErrors(parsed.error) };

  // Honeypot: real users never see or fill this field. Pretend success for bots.
  if (formData.get("website")) return { status: "success", data: parsed.data };

  const { email, company, focusArea } = parsed.data;
  const admin = createAdminClient();

  const since = new Date(Date.now() - RATE_LIMIT.windowMinutes * 60_000).toISOString();
  const { count } = await admin
    .from("scoping_requests")
    .select("id", { count: "exact", head: true })
    .eq("email", email)
    .gte("created_at", since);
  if ((count ?? 0) >= RATE_LIMIT.max) {
    return { status: "error", message: "We already have your recent requests — an engineer will be in touch shortly." };
  }

  const user = await getCurrentUser();
  const { error } = await admin
    .from("scoping_requests")
    .insert({ email, company, focus_area: focusArea, user_id: user?.id ?? null });
  if (error) {
    console.error("[scoping] insert failed", error);
    return { status: "error", message: "Something went wrong on our side. Please try again in a moment." };
  }

  const env = serverEnv();
  await Promise.all([
    sendEmailSafely("scoping-received", {
      to: email,
      replyTo: env.TEAM_INBOX_EMAIL,
      subject: `We received your ${focusArea} scoping request`,
      react: ScopingReceivedEmail({ company, focusArea, dashboardUrl: `${getSiteUrl()}/dashboard` }),
      tags: [{ name: "category", value: "scoping" }],
    }),
    sendEmailSafely("scoping-alert", {
      to: env.TEAM_INBOX_EMAIL,
      replyTo: email,
      subject: `New scoping request: ${company} — ${focusArea}`,
      react: ScopingAlertEmail({
        email,
        company,
        focusArea,
        signedIn: Boolean(user),
        submittedAt: new Date().toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }) + " UTC",
      }),
      tags: [{ name: "category", value: "lead" }],
    }),
  ]);

  return { status: "success", data: parsed.data };
}
