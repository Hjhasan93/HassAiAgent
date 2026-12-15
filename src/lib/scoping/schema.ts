import { z } from "zod";
import type { FocusArea } from "@/lib/supabase/types";

export const FOCUS_AREAS = [
  "Autonomous Agent",
  "Enterprise RAG",
  "Fine-Tuning & Evals",
  "Security & Guardrails",
] as const satisfies readonly FocusArea[];

/** Shared by the client form (inline validation) and the server action (authoritative). */
export const scopingSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your work email.")
    .pipe(z.email("That email doesn’t look right."))
    .transform((v) => v.toLowerCase()),
  company: z.string().trim().min(1, "Tell us which company or team.").max(120, "Keep it under 120 characters."),
  focusArea: z.enum(FOCUS_AREAS),
});

export type ScopingInput = z.infer<typeof scopingSchema>;
export type ScopingFieldErrors = Partial<Record<"email" | "company" | "focusArea", string>>;

export function fieldErrors(error: z.ZodError): ScopingFieldErrors {
  const out: ScopingFieldErrors = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof ScopingFieldErrors;
    out[key] ??= issue.message;
  }
  return out;
}
