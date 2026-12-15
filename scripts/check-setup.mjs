#!/usr/bin/env node
// Verifies .env.local against the real services and says exactly what to fix.
//   npm run check:setup
import { c, isPlaceholder, loadEnv, stripeClient } from "./lib.mjs";

const { env, found } = loadEnv();
let failures = 0;
let warnings = 0;

const ok = (msg) => console.log(`  ${c.green("✔")} ${msg}`);
const bad = (msg, fix) => {
  failures++;
  console.log(`  ${c.red("✖")} ${msg}${fix ? `\n      ${c.dim("→ " + fix)}` : ""}`);
};
const warn = (msg, fix) => {
  warnings++;
  console.log(`  ${c.yellow("⚠")} ${msg}${fix ? `\n      ${c.dim("→ " + fix)}` : ""}`);
};
const section = (title) => console.log(`\n${c.bold(title)}`);

const major = Number(process.versions.node.split(".")[0]);
section("Node.js");
if (major >= 22) ok(`Node ${process.versions.node}`);
else warn(`Node ${process.versions.node} — this project needs Node 22`, "Run: nvm use 22.12.0  (see docs/SETUP_GUIDE.md, step 0)");

section("Environment file");
if (!found) {
  bad(".env.local not found", "Copy .env.example to .env.local, then fill it in");
  finish();
}
ok(".env.local found");

const required = [
  "NEXT_PUBLIC_SITE_URL",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
  "SUPABASE_SECRET_KEY",
  "STRIPE_SECRET_KEY",
  "STRIPE_WEBHOOK_SECRET",
  "STRIPE_PRICE_PILOT_DEPOSIT",
  "STRIPE_PRICE_RETAINER_MONTHLY",
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "TEAM_INBOX_EMAIL",
];
const missing = required.filter((k) => isPlaceholder(env[k]));
if (missing.length) warn(`Still to fill in: ${missing.join(", ")}`);
else ok("All variables are filled in");

await checkSupabase();
await checkStripe();
await checkResend();
finish();

// ─── Supabase ────────────────────────────────────────────────────────────────
async function checkSupabase() {
  section("Supabase");
  const url = env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/+$/, "");
  const pub = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const secret = env.SUPABASE_SECRET_KEY;
  if (isPlaceholder(url) || isPlaceholder(pub) || isPlaceholder(secret)) {
    return warn("Skipped — Supabase values not filled in yet", "Guide step 1");
  }
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(url)) warn(`URL looks unusual: ${url}`, "Expected https://<project-ref>.supabase.co");

  const headers = (key) => ({ apikey: key, ...(key.startsWith("eyJ") ? { Authorization: `Bearer ${key}` } : {}) });

  try {
    const res = await fetch(`${url}/auth/v1/settings`, { headers: headers(pub) });
    if (res.ok) ok("Project reachable, publishable key valid");
    else bad(`Publishable key rejected (HTTP ${res.status})`, "Copy it again from Project Settings → API Keys");
  } catch {
    return bad(`Cannot reach ${url}`, "Check NEXT_PUBLIC_SUPABASE_URL");
  }

  const res = await fetch(`${url}/rest/v1/profiles?select=id&limit=1`, { headers: headers(secret) });
  if (res.ok) ok("Secret key valid, database tables exist");
  else if (res.status === 401 || res.status === 403) bad("Secret key rejected", "Use the *secret* key (sb_secret_…), not the publishable one");
  else if (res.status === 404) bad("Tables not found — the database migration hasn't been applied", "Guide step 1.3: run the SQL migration");
  else bad(`Unexpected response from database (HTTP ${res.status})`);
}

// ─── Stripe ──────────────────────────────────────────────────────────────────
async function checkStripe() {
  section("Stripe");
  const key = env.STRIPE_SECRET_KEY;
  if (isPlaceholder(key)) return warn("Skipped — STRIPE_SECRET_KEY not filled in yet", "Guide step 2");
  if (!key.startsWith("sk_")) return bad("STRIPE_SECRET_KEY should start with sk_test_ (or sk_live_)", "Use the Secret key, not the Publishable key");

  const live = key.startsWith("sk_live_");
  const stripe = stripeClient(key);
  try {
    await stripe("GET", "balance");
    ok(`Secret key valid (${live ? c.red("LIVE mode") : "test mode"})`);
  } catch (e) {
    return bad(`Secret key rejected: ${e.message}`);
  }

  const expectPrice = async (name, id, { recurring }) => {
    if (isPlaceholder(id)) return warn(`${name} not set`, "Run: npm run setup:stripe");
    try {
      const price = await stripe("GET", `prices/${id}`);
      if (!price.active) return bad(`${name} (${id}) is archived`, "Run: npm run setup:stripe");
      if (recurring && price.type !== "recurring") return bad(`${name} must be a monthly recurring price`, "Run: npm run setup:stripe");
      if (!recurring && price.type !== "one_time") return bad(`${name} must be a one-time price`, "Run: npm run setup:stripe");
      ok(`${name}: ${(price.unit_amount / 100).toLocaleString("en-US", { style: "currency", currency: price.currency.toUpperCase() })}${recurring ? " / month" : " one-time"}`);
    } catch {
      bad(`${name} (${id}) not found in this Stripe account/mode`, "Run: npm run setup:stripe");
    }
  };
  await expectPrice("Pilot deposit price", env.STRIPE_PRICE_PILOT_DEPOSIT, { recurring: false });
  await expectPrice("Retainer price", env.STRIPE_PRICE_RETAINER_MONTHLY, { recurring: true });

  try {
    const portal = await stripe("GET", "billing_portal/configurations", { is_default: "true", limit: "1" });
    if (portal.data.length) ok("Customer portal is configured");
    else warn("Customer portal not configured yet — “Manage billing” won’t work", "Guide step 2.3: Settings → Billing → Customer portal → Save");
  } catch {
    warn("Couldn’t check the customer portal configuration");
  }

  const whsec = env.STRIPE_WEBHOOK_SECRET;
  if (isPlaceholder(whsec)) warn("STRIPE_WEBHOOK_SECRET not set", "Locally: run `npm run stripe:listen` and copy the whsec_… it prints");
  else if (!whsec.startsWith("whsec_")) bad("STRIPE_WEBHOOK_SECRET should start with whsec_");
  else ok("Webhook secret has the right format");
}

// ─── Resend ──────────────────────────────────────────────────────────────────
async function checkResend() {
  section("Resend");
  const key = env.RESEND_API_KEY;
  if (isPlaceholder(key)) return warn("Skipped — RESEND_API_KEY not filled in yet", "Guide step 3");
  if (!key.startsWith("re_")) return bad("RESEND_API_KEY should start with re_");

  const fromDomain = (env.EMAIL_FROM?.match(/<([^>]+)>/)?.[1] ?? env.EMAIL_FROM ?? "").split("@")[1];
  const res = await fetch("https://api.resend.com/domains", { headers: { Authorization: `Bearer ${key}` } });
  const body = await res.json().catch(() => ({}));

  if (res.status === 401 && /restricted/i.test(JSON.stringify(body))) {
    ok("API key valid (sending-only key — domain status can’t be checked with it)");
    return warn(`Make sure ${fromDomain || "your sending domain"} shows “Verified” at resend.com/domains`);
  }
  if (!res.ok) return bad(`API key rejected (HTTP ${res.status})`, "Create a new key at resend.com/api-keys");
  ok("API key valid");

  if (!fromDomain || isPlaceholder(env.EMAIL_FROM)) return warn("EMAIL_FROM not set", 'e.g. EMAIL_FROM="Kestrel AI <hello@mail.yourdomain.com>"');
  const domain = body.data?.find((d) => d.name === fromDomain);
  if (!domain) bad(`Domain ${fromDomain} (from EMAIL_FROM) isn’t added in Resend`, "Guide step 3.1");
  else if (domain.status !== "verified") warn(`Domain ${fromDomain} is “${domain.status}”, not verified yet`, "Add the DNS records Resend shows; verification can take a few minutes");
  else ok(`Sending domain ${fromDomain} is verified`);
}

function finish() {
  console.log(
    `\n${failures ? c.red(`${failures} problem(s)`) : c.green("No problems")}${warnings ? c.yellow(`, ${warnings} warning(s)`) : ""}\n`,
  );
  process.exit(failures ? 1 : 0);
}
