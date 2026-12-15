import "server-only";
import { z } from "zod";

/**
 * Server-side environment, validated on first use (not at import time) so
 * `next build` and CI work without secrets. A missing variable fails fast
 * with a clear message the first time a request needs it.
 */
const serverSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
  SUPABASE_SECRET_KEY: z.string().min(1),

  STRIPE_SECRET_KEY: z.string().startsWith("sk_"),
  STRIPE_WEBHOOK_SECRET: z.string().startsWith("whsec_"),
  STRIPE_PRICE_PILOT_DEPOSIT: z.string().startsWith("price_"),
  STRIPE_PRICE_RETAINER_MONTHLY: z.string().startsWith("price_"),

  RESEND_API_KEY: z.string().startsWith("re_"),
  EMAIL_FROM: z.string().min(3),
  TEAM_INBOX_EMAIL: z.email(),
});

export type ServerEnv = z.infer<typeof serverSchema>;

let cached: ServerEnv | undefined;

export function serverEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverSchema.safeParse(process.env);
  if (!parsed.success) {
    const missing = parsed.error.issues.map((i) => `  • ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Invalid or missing environment variables:\n${missing}\nSee .env.example.`);
  }
  cached = parsed.data;
  return cached;
}
