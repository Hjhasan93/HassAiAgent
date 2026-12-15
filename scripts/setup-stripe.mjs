#!/usr/bin/env node
// Creates the two Stripe prices this app needs and writes their IDs to .env.local.
// Safe to run repeatedly: prices are found by lookup key instead of being duplicated.
//
//   npm run setup:stripe                          # $12,000 pilot, $8,500/mo retainer
//   npm run setup:stripe -- --pilot=15000 --retainer=9000
//
// Uses STRIPE_SECRET_KEY from .env.local. Refuses live keys unless you pass --live.
// Live mode never touches .env.local; it prints the IDs to paste into Vercel:
//   $env:STRIPE_SECRET_KEY="sk_live_…"; npm run setup:stripe -- --live
import { c, loadEnv, stripeClient, writeEnvValue } from "./lib.mjs";

const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);

const { env, found } = loadEnv();
const key = env.STRIPE_SECRET_KEY;

const live = key?.startsWith("sk_live_");
if (!found && !live) fail("No .env.local found. Copy .env.example to .env.local first.");
if (!key || !key.startsWith("sk_") || key.includes("xxx")) fail("Put your Stripe secret key (sk_test_…) in .env.local first.");
if (key.startsWith("sk_live_") && !args.live) fail("That is a LIVE key. Re-run with --live if you really mean to create live prices.");

const dollars = (v, fallback) => {
  const n = Number(v ?? fallback);
  if (!Number.isFinite(n) || n <= 0) fail(`Invalid amount: ${v}`);
  return Math.round(n * 100);
};

const PRICES = [
  {
    arg: "pilot",
    env: "STRIPE_PRICE_PILOT_DEPOSIT",
    lookup_key: "kestrel_pilot_deposit",
    name: "Production Pilot — deposit",
    description: "Deposit for a fixed-scope 4-week production AI pilot",
    unit_amount: dollars(args.pilot, 12000),
  },
  {
    arg: "retainer",
    env: "STRIPE_PRICE_RETAINER_MONTHLY",
    lookup_key: "kestrel_retainer_monthly",
    name: "Support Retainer",
    description: "Monthly support retainer: continuous evals, upgrades and priority support",
    unit_amount: dollars(args.retainer, 8500),
    interval: "month",
  },
];

const stripe = stripeClient(key);
const mode = live ? c.red("LIVE") : c.green("TEST");
console.log(`\nStripe setup (${mode} mode)\n`);

try {
for (const p of PRICES) {
  const existing = await stripe("GET", "prices", { "lookup_keys[]": p.lookup_key, active: "true", limit: "1" });
  let price = existing.data[0];

  if (price) {
    const amountChanged = price.unit_amount !== p.unit_amount;
    if (amountChanged && args[p.arg]) {
      // Prices are immutable in Stripe: create a new one and move the lookup key to it.
      price = await createPrice(p, true);
      console.log(`${c.green("✔")} ${p.name}: new price ${price.id} (${fmt(price.unit_amount)}) — lookup key moved`);
    } else {
      console.log(`${c.green("✔")} ${p.name}: already exists ${c.dim(price.id)} (${fmt(price.unit_amount)})`);
    }
  } else {
    price = await createPrice(p, false);
    console.log(`${c.green("✔")} ${p.name}: created ${price.id} (${fmt(price.unit_amount)}${p.interval ? " / month" : ", one-time"})`);
  }
  if (live) console.log(`    ${p.env}=${price.id}`);
  else writeEnvValue(p.env, price.id);
}
} catch (err) {
  fail(`Stripe said: ${err.message}`);
}

console.log(
  live
    ? `\n${c.green("✔")} Paste the two lines above into Vercel → Settings → Environment Variables (Production)`
    : `\n${c.green("✔")} Wrote STRIPE_PRICE_PILOT_DEPOSIT and STRIPE_PRICE_RETAINER_MONTHLY to .env.local`,
);
console.log(c.dim("  Keep the prices shown on the website in sync: src/data/content.ts → ENGAGEMENT_PLANS\n"));

async function createPrice(p, transferLookupKey) {
  const params = {
    currency: "usd",
    unit_amount: String(p.unit_amount),
    lookup_key: p.lookup_key,
    "product_data[name]": p.name,
    "product_data[metadata][app]": "kestrel",
    "metadata[app]": "kestrel",
  };
  if (transferLookupKey) params.transfer_lookup_key = "true";
  if (p.interval) params["recurring[interval]"] = p.interval;
  return stripe("POST", "prices", params);
}

function fmt(cents) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100);
}

function fail(msg) {
  console.error(`\n${c.red("✖")} ${msg}\n`);
  process.exit(1);
}
