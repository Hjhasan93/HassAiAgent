import type Stripe from "stripe";
import { describe, expect, it } from "vitest";
import {
  checkoutSessionToPayment,
  invoiceSubscriptionId,
  invoiceToPayment,
  isSubscriptionInvoice,
  paymentKindFromMetadata,
  subscriptionToRow,
} from "./mappers";

const USER = "00000000-0000-0000-0000-000000000001";

// Minimal fixtures: only the fields the mappers read.
const session = (overrides: Partial<Stripe.Checkout.Session> = {}) =>
  ({
    id: "cs_test_1",
    amount_total: 1_200_000,
    currency: "usd",
    payment_intent: "pi_1",
    metadata: { user_id: USER, plan: "pilot" },
    ...overrides,
  }) as Stripe.Checkout.Session;

const invoice = (overrides: Partial<Stripe.Invoice> = {}) =>
  ({
    id: "in_1",
    amount_paid: 850_000,
    currency: "usd",
    hosted_invoice_url: "https://invoice.stripe.com/i/1",
    billing_reason: "subscription_cycle",
    lines: { data: [{ description: "Support Retainer × 1" }] },
    parent: { type: "subscription_details", subscription_details: { subscription: "sub_1", metadata: {} } },
    ...overrides,
  }) as unknown as Stripe.Invoice;

describe("paymentKindFromMetadata", () => {
  it("maps known plans and defaults unknown ones to pilot deposit", () => {
    expect(paymentKindFromMetadata({ plan: "retainer" })).toBe("retainer");
    expect(paymentKindFromMetadata({ plan: "pilot" })).toBe("pilot_deposit");
    expect(paymentKindFromMetadata({ plan: "bogus" })).toBe("pilot_deposit");
    expect(paymentKindFromMetadata(null)).toBe("pilot_deposit");
  });
});

describe("checkoutSessionToPayment", () => {
  it("maps a paid pilot checkout session", () => {
    expect(checkoutSessionToPayment(session(), USER)).toMatchObject({
      user_id: USER,
      kind: "pilot_deposit",
      status: "paid",
      amount: 1_200_000,
      currency: "usd",
      stripe_checkout_session_id: "cs_test_1",
      stripe_payment_intent_id: "pi_1",
    });
  });

  it("accepts an expanded payment intent object", () => {
    const row = checkoutSessionToPayment(session({ payment_intent: { id: "pi_exp" } as Stripe.PaymentIntent }), USER);
    expect(row.stripe_payment_intent_id).toBe("pi_exp");
  });
});

describe("invoices", () => {
  it("reads the subscription id from invoice.parent", () => {
    expect(invoiceSubscriptionId(invoice())).toBe("sub_1");
    expect(invoiceSubscriptionId(invoice({ parent: null }))).toBeNull();
  });

  it("only treats subscription-billed invoices as retainer payments", () => {
    expect(isSubscriptionInvoice(invoice())).toBe(true);
    expect(isSubscriptionInvoice(invoice({ billing_reason: "subscription_create" }))).toBe(true);
    expect(isSubscriptionInvoice(invoice({ billing_reason: "manual" }))).toBe(false);
    expect(isSubscriptionInvoice(invoice({ parent: null }))).toBe(false);
  });

  it("maps a paid invoice to a retainer payment", () => {
    expect(invoiceToPayment(invoice(), USER)).toMatchObject({
      kind: "retainer",
      amount: 850_000,
      receipt_url: "https://invoice.stripe.com/i/1",
      stripe_invoice_id: "in_1",
      description: "Support Retainer × 1",
    });
  });
});

describe("subscriptionToRow", () => {
  it("takes period end from the first subscription item", () => {
    const sub = {
      id: "sub_1",
      status: "active",
      cancel_at_period_end: false,
      canceled_at: null,
      items: { data: [{ price: { id: "price_retainer" }, current_period_end: 1_800_000_000 }] },
    } as unknown as Stripe.Subscription;

    expect(subscriptionToRow(sub, USER)).toEqual({
      id: "sub_1",
      user_id: USER,
      status: "active",
      price_id: "price_retainer",
      current_period_end: new Date(1_800_000_000 * 1000).toISOString(),
      cancel_at_period_end: false,
      canceled_at: null,
    });
  });
});
