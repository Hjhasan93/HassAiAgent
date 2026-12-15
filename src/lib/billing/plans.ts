import type { PaymentKind } from "@/lib/supabase/types";

export const PLAN_IDS = ["pilot", "retainer"] as const;
export type PlanId = (typeof PLAN_IDS)[number];

export const isPlanId = (v: unknown): v is PlanId => typeof v === "string" && (PLAN_IDS as readonly string[]).includes(v);

type PlanConfig = {
  mode: "payment" | "subscription";
  paymentKind: PaymentKind;
  /** Name of the env var holding the Stripe Price ID. */
  priceEnv: "STRIPE_PRICE_PILOT_DEPOSIT" | "STRIPE_PRICE_RETAINER_MONTHLY";
};

/**
 * Billing behaviour per plan. Prices and amounts live in Stripe;
 * display copy lives in src/data/content.ts (ENGAGEMENT_PLANS).
 */
export const PLANS: Record<PlanId, PlanConfig> = {
  pilot: { mode: "payment", paymentKind: "pilot_deposit", priceEnv: "STRIPE_PRICE_PILOT_DEPOSIT" },
  retainer: { mode: "subscription", paymentKind: "retainer", priceEnv: "STRIPE_PRICE_RETAINER_MONTHLY" },
};

/** Subscription statuses that count as an existing retainer (block a second checkout). */
export const LIVE_SUBSCRIPTION_STATUSES = ["active", "trialing", "past_due", "unpaid", "incomplete"] as const;

export function formatMoney(amountMinor: number, currency: string) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
    maximumFractionDigits: amountMinor % 100 === 0 ? 0 : 2,
  }).format(amountMinor / 100);
}
