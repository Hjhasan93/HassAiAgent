import "server-only";
import type Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSubscriptionInvoice } from "./mappers";
import { markRefunded, recordSubscriptionInvoice, syncCheckoutSession, syncSubscription } from "./sync";

/** Events this app subscribes to — configure the same list on the Stripe webhook endpoint. */
export const HANDLED_EVENTS = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "customer.subscription.created",
  "customer.subscription.updated",
  "customer.subscription.deleted",
  "invoice.paid",
  "charge.refunded",
] as const;

/**
 * Processes a verified Stripe event exactly once. Throwing returns a 5xx so
 * Stripe retries; handlers are idempotent, so partial work is safe to redo.
 */
export async function handleStripeEvent(event: Stripe.Event) {
  const admin = createAdminClient();

  const { data: seen } = await admin.from("stripe_events").select("id").eq("id", event.id).maybeSingle();
  if (seen) return { status: "duplicate" as const };

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded":
      await syncCheckoutSession(event.data.object, { notify: true });
      break;

    case "customer.subscription.created":
      await syncSubscription(event.data.object, { notify: event.data.object.status === "active" });
      break;

    case "customer.subscription.updated": {
      // Notify only on a transition into "active" (e.g. incomplete -> active).
      const previous = event.data.previous_attributes?.status;
      const activated = event.data.object.status === "active" && previous !== undefined && previous !== "active";
      await syncSubscription(event.data.object, { notify: activated });
      break;
    }

    case "customer.subscription.deleted":
      await syncSubscription(event.data.object, { notify: false });
      break;

    case "invoice.paid":
      if (isSubscriptionInvoice(event.data.object)) await recordSubscriptionInvoice(event.data.object);
      break;

    case "charge.refunded":
      await markRefunded(event.data.object);
      break;

    default:
      return { status: "ignored" as const };
  }

  // Recorded last: if processing failed above, Stripe's retry will run it again.
  const { error } = await admin.from("stripe_events").upsert({ id: event.id, type: event.type }, { onConflict: "id" });
  if (error) console.error("[stripe] failed to record event", event.id, error);
  return { status: "processed" as const };
}
