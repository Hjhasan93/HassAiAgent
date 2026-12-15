import type Stripe from "stripe";
import type { Insert, PaymentKind } from "@/lib/supabase/types";
import { isPlanId, PLANS } from "./plans";

/** Pure Stripe → database row mappers. No I/O, so they are unit-tested directly. */

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === "string" ? v : (v?.id ?? null));
const toIso = (unix: number | null | undefined) => (unix ? new Date(unix * 1000).toISOString() : null);

export function paymentKindFromMetadata(metadata: Stripe.Metadata | null | undefined): PaymentKind {
  const plan = metadata?.plan;
  return isPlanId(plan) ? PLANS[plan].paymentKind : "pilot_deposit";
}

export function checkoutSessionToPayment(session: Stripe.Checkout.Session, userId: string): Insert<"payments"> {
  return {
    user_id: userId,
    kind: paymentKindFromMetadata(session.metadata),
    status: "paid",
    amount: session.amount_total ?? 0,
    currency: session.currency ?? "usd",
    description: "Production pilot deposit",
    stripe_checkout_session_id: session.id,
    stripe_payment_intent_id: idOf(session.payment_intent),
  };
}

export function invoiceToPayment(invoice: Stripe.Invoice, userId: string): Insert<"payments"> {
  return {
    user_id: userId,
    kind: "retainer",
    status: "paid",
    amount: invoice.amount_paid,
    currency: invoice.currency,
    description: invoice.lines?.data?.[0]?.description ?? "Support retainer",
    receipt_url: invoice.hosted_invoice_url ?? null,
    stripe_invoice_id: invoice.id ?? null,
  };
}

export function subscriptionToRow(sub: Stripe.Subscription, userId: string): Insert<"subscriptions"> {
  const item = sub.items.data[0];
  return {
    id: sub.id,
    user_id: userId,
    status: sub.status,
    price_id: item?.price.id ?? null,
    current_period_end: toIso(item?.current_period_end),
    cancel_at_period_end: sub.cancel_at_period_end,
    canceled_at: toIso(sub.canceled_at),
  };
}

/** Subscription id an invoice belongs to (API ≥ 2025-03: lives under `parent`). */
export function invoiceSubscriptionId(invoice: Stripe.Invoice): string | null {
  return idOf(invoice.parent?.subscription_details?.subscription);
}

export function isSubscriptionInvoice(invoice: Stripe.Invoice): boolean {
  return Boolean(invoice.billing_reason?.startsWith("subscription")) && invoiceSubscriptionId(invoice) !== null;
}

export { idOf };
