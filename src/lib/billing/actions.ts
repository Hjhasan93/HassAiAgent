"use server";

import { redirect } from "next/navigation";
import { serverEnv } from "@/lib/env";
import { getSiteUrl } from "@/lib/site-url";
import { getStripe } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { getCurrentUser } from "@/lib/supabase/server";
import { isPlanId, LIVE_SUBSCRIPTION_STATUSES, PLANS } from "./plans";

/** Returns the user's Stripe customer, creating and storing it on first use. */
async function getOrCreateCustomer(user: { id: string; email?: string }) {
  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("stripe_customer_id, company").eq("id", user.id).single();
  if (profile?.stripe_customer_id) return profile.stripe_customer_id;

  const customer = await getStripe().customers.create(
    { email: user.email, name: profile?.company ?? undefined, metadata: { user_id: user.id } },
    { idempotencyKey: `customer-create/${user.id}` },
  );
  // Only set if still empty, so a concurrent request can't overwrite a stored ID.
  await admin.from("profiles").update({ stripe_customer_id: customer.id }).eq("id", user.id).is("stripe_customer_id", null);
  const { data } = await admin.from("profiles").select("stripe_customer_id").eq("id", user.id).single();
  return data?.stripe_customer_id ?? customer.id;
}

export async function startCheckout(formData: FormData) {
  const plan = formData.get("plan");
  if (!isPlanId(plan)) redirect("/dashboard?notice=invalid-plan");

  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/dashboard?plan=${plan}`)}`);

  const admin = createAdminClient();
  const config = PLANS[plan];

  // Guard against double purchases (e.g. two tabs).
  if (plan === "pilot") {
    const { count } = await admin
      .from("payments")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("kind", "pilot_deposit")
      .eq("status", "paid");
    if (count) redirect("/dashboard?notice=pilot-already-paid");
  } else {
    const { count } = await admin
      .from("subscriptions")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .in("status", [...LIVE_SUBSCRIPTION_STATUSES]);
    if (count) redirect("/dashboard?notice=retainer-exists");
  }

  const site = getSiteUrl();
  const metadata = { user_id: user.id, plan };
  const session = await getStripe().checkout.sessions.create({
    mode: config.mode,
    customer: await getOrCreateCustomer(user),
    client_reference_id: user.id,
    line_items: [{ price: serverEnv()[config.priceEnv], quantity: 1 }],
    metadata,
    ...(config.mode === "payment"
      ? { payment_intent_data: { metadata, description: "Kestrel AI — production pilot deposit" } }
      : { subscription_data: { metadata } }),
    customer_update: { name: "auto", address: "auto" },
    billing_address_collection: "auto",
    allow_promotion_codes: true,
    success_url: `${site}/dashboard?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${site}/dashboard?checkout=canceled`,
  });

  if (!session.url) throw new Error("Stripe did not return a Checkout URL");
  redirect(session.url);
}

export async function openBillingPortal() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");

  const { data: profile } = await createAdminClient()
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .single();
  if (!profile?.stripe_customer_id) redirect("/dashboard?notice=no-billing-account");

  const portal = await getStripe().billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${getSiteUrl()}/dashboard`,
  });
  redirect(portal.url);
}
