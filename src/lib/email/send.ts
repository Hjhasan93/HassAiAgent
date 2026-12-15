import "server-only";
import type { ReactElement } from "react";
import { Resend } from "resend";
import { serverEnv } from "@/lib/env";

let resend: Resend | undefined;

type SendEmailInput = {
  to: string | string[];
  subject: string;
  react: ReactElement;
  replyTo?: string;
  /** Dedupes retries (e.g. Stripe webhook redelivery) for 24h on Resend's side. */
  idempotencyKey?: string;
  tags?: { name: string; value: string }[];
};

export async function sendEmail({ idempotencyKey, ...input }: SendEmailInput) {
  const env = serverEnv();
  resend ??= new Resend(env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send(
    { from: env.EMAIL_FROM, ...input },
    idempotencyKey ? { idempotencyKey } : undefined,
  );
  if (error) throw new Error(`Resend: ${error.name} — ${error.message}`);
  return data;
}

/**
 * Fire-and-report variant for side-effect emails: a failed email is logged,
 * never allowed to roll back the user's action or fail a webhook.
 */
export async function sendEmailSafely(label: string, input: SendEmailInput) {
  try {
    await sendEmail(input);
    return true;
  } catch (err) {
    console.error(`[email] ${label} failed`, err);
    return false;
  }
}
