import "server-only";
import type Stripe from "stripe";
import PilotConfirmedEmail from "@/emails/pilot-confirmed";
import RetainerActiveEmail from "@/emails/retainer-active";
import { sendEmailSafely } from "@/lib/email/send";
import { getSiteUrl } from "@/lib/site-url";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { checkoutSessionToPayment, idOf, invoiceSubscriptionId, invoiceToPayment, subscriptionToRow } from "./mappers";
import { formatMoney } from "./plans";

/**
 * Writes Stripe state into Supabase. Every write is an upsert on a Stripe ID,
 * so running any function twice (webhook retries, success-page eager sync) is safe.
 */

/** `notify`: send the customer-facing email for this change (webhooks only, never on eager sync). */
type SyncOptions = { notify: boolean };

/** Resolve our user from Stripe metadata, falling back to the stored customer ID. */
async function resolveUserId(metadata: Stripe.Metadata | null | undefined, customer: unknown): Promise<string | null> {
  if (metadata?.user_id) return metadata.user_id;
  const customerId = idOf(customer as string | { id: string } | null);
  if (!customerId) return null;
  const { data } = await createAdminClient()
    .from("profiles")
    .select("id")
    .eq("stripe_customer_id", customerId)
    .maybeSingle();
  return data?.id ?? null;
}

async function userEmail(userId: string) {
  const { data } = await createAdminClient().from("profiles").select("email").eq("id", userId).maybeSingle();
  return data?.email ?? null;
}

export async function syncCheckoutSession(session: Stripe.Checkout.Session, { notify }: SyncOptions) {
  const userId = session.client_reference_id ?? (await resolveUserId(session.metadata, session.customer));
  if (!userId) throw new Error(`No user for checkout session ${session.id}`);

  if (session.mode === "subscription") {
    const subId = idOf(session.subscription);
    if (!subId) return;
    const sub = await getStripe().subscriptions.retrieve(subId);
    await syncSubscription(sub, { notify: notify && sub.status === "active", userId });
    return;
  }

  // One-time payment: only record once funds are confirmed (async methods settle later).
  if (session.payment_status !== "paid") return;

  const row = checkoutSessionToPayment(session, userId);
  const { error } = await createAdminClient()
    .from("payments")
    .upsert(row, { onConflict: "stripe_checkout_session_id", ignoreDuplicates: true });
  if (error) throw error;

  if (notify) {
    const to = session.customer_details?.email ?? (await userEmail(userId));
    if (to) {
      await sendEmailSafely("pilot-confirmed", {
        to,
        subject: "Your Kestrel production pilot is reserved",
        react: PilotConfirmedEmail({ amount: formatMoney(row.amount, row.currency), dashboardUrl: `${getSiteUrl()}/dashboard` }),
        idempotencyKey: `pilot-confirmed/${session.id}`,
        tags: [{ name: "category", value: "billing" }],
      });
    }
  }
}

export async function syncSubscription(sub: Stripe.Subscription, opts: SyncOptions & { userId?: string }) {
  const userId = opts.userId ?? (await resolveUserId(sub.metadata, sub.customer));
  if (!userId) throw new Error(`No user for subscription ${sub.id}`);

  const row = subscriptionToRow(sub, userId);
  const { error } = await createAdminClient().from("subscriptions").upsert(row, { onConflict: "id" });
  if (error) throw error;

  // Callers decide when a change is an activation (see webhooks.ts); the idempotency
  // key collapses duplicates from checkout.session.completed + subscription.created.
  if (opts.notify && row.status === "active") {
    const to = await userEmail(userId);
    if (to) {
      const renewsOn = row.current_period_end
        ? new Date(row.current_period_end).toLocaleDateString("en-US", { dateStyle: "long" })
        : null;
      await sendEmailSafely("retainer-active", {
        to,
        subject: "Your Kestrel support retainer is active",
        react: RetainerActiveEmail({ renewsOn, dashboardUrl: `${getSiteUrl()}/dashboard` }),
        idempotencyKey: `retainer-active/${sub.id}`,
        tags: [{ name: "category", value: "billing" }],
      });
    }
  }
}

export async function recordSubscriptionInvoice(invoice: Stripe.Invoice) {
  const subId = invoiceSubscriptionId(invoice);
  let userId = await resolveUserId(invoice.parent?.subscription_details?.metadata, invoice.customer);
  if (!userId && subId) {
    const { data } = await createAdminClient().from("subscriptions").select("user_id").eq("id", subId).maybeSingle();
    userId = data?.user_id ?? null;
  }
  if (!userId) throw new Error(`No user for invoice ${invoice.id}`);

  const { error } = await createAdminClient()
    .from("payments")
    .upsert(invoiceToPayment(invoice, userId), { onConflict: "stripe_invoice_id", ignoreDuplicates: true });
  if (error) throw error;
}

export async function markRefunded(charge: Stripe.Charge) {
  const paymentIntent = idOf(charge.payment_intent);
  if (!paymentIntent || !charge.refunded) return;
  const { error } = await createAdminClient()
    .from("payments")
    .update({ status: "refunded" })
    .eq("stripe_payment_intent_id", paymentIntent);
  if (error) throw error;
}

/**
 * Eager sync from the Checkout success redirect, so the portal is current even
 * before the webhook lands. Never sends email: the webhook owns notifications.
 */
export async function syncCheckoutSessionForUser(sessionId: string, userId: string) {
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.client_reference_id !== userId) return; // not this user's session
    await syncCheckoutSession(session, { notify: false });
  } catch (err) {
    console.error("[stripe] eager checkout sync failed", sessionId, err);
  }
}
