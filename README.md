# Kestrel AI — website & client portal

Marketing site plus a signed-in client portal where clients reserve a production pilot (one-time deposit) and manage a monthly support retainer.

> **First time setting this up?** Follow **[docs/SETUP_GUIDE.md](docs/SETUP_GUIDE.md)**, a click-by-click walkthrough from zero to a working test payment. Run `npm run check:setup` at any point to see what is still missing.

| Concern | Service | Where it lives |
| --- | --- | --- |
| App framework & hosting | Next.js 15 (App Router) on Vercel | `src/app` |
| Auth (passwordless email links) | Supabase Auth | `src/lib/supabase`, `src/lib/auth`, `src/middleware.ts` |
| Database | Supabase Postgres + RLS | `supabase/migrations` |
| Payments & billing portal | Stripe Checkout, Customer Portal, webhooks | `src/lib/billing`, `src/app/api/stripe/webhook` |
| Transactional email | Resend + React Email | `src/lib/email`, `src/emails` |
| CI / migrations | GitHub Actions | `.github/workflows` |

---

## How it fits together

```
Visitor ──► /  (static marketing page)
             ├─ Scoping form ──► server action ──► scoping_requests table
             │                                  └► Resend: confirmation to client + alert to team
             └─ "Reserve a pilot" ──► /dashboard?plan=pilot
                                         │ (middleware: not signed in → /login)
/login ──► magic link email (Supabase) ──► /auth/confirm ──► /dashboard
/dashboard ──► "Pay deposit" ──► server action ──► Stripe Checkout
                                                     │
Stripe ──► POST /api/stripe/webhook ──► payments / subscriptions tables
                                     └► Resend: "pilot reserved" / "retainer active"
```

Key design decisions:

- **Stripe is the source of truth for billing.** Supabase holds a read-model synced by webhooks. Every write is an upsert keyed on a Stripe ID, so redelivered webhooks are harmless; `stripe_events` skips events that were already processed.
- **The success page doesn't wait for the webhook.** After Checkout, `/dashboard` fetches the session and syncs it (without sending email). The webhook owns all notifications.
- **RLS everywhere.** Users can only `select` their own rows. All writes to billing and lead tables use the server-only secret key. Users can't edit `email` or `stripe_customer_id` (enforced with column grants).
- **Env vars are validated lazily** (`src/lib/env.ts`), so `next build` and CI need no secrets. A missing variable fails loudly the first time it's needed.
- **Email never breaks a user action.** A failed email is logged; the request or webhook still succeeds. Billing emails use Resend idempotency keys.
- **The marketing page stays static.** Middleware only runs on `/dashboard` and `/login`. The header loads the Supabase SDK lazily, just to show "Sign in" or "Dashboard".

---

## Local development

Requires **Node 22** (`.nvmrc`). The Supabase SDK no longer supports older versions.

```bash
npm install
cp .env.example .env.local     # fill in test-mode keys (see below)
npm run dev                    # http://localhost:3000
```

Useful scripts:

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run stripe:listen` | Forward Stripe test webhooks to localhost (needs the [Stripe CLI](https://docs.stripe.com/stripe-cli)); prints the `whsec_…` for `.env.local` |
| `npm run email:dev` | Preview email templates at http://localhost:3001 |
| `npm run lint` / `typecheck` / `test` | Same checks CI runs |
| `npm run db:types` | Regenerate `database.types.ts` from the linked Supabase project |
| `npm run setup:stripe` | Create the Stripe prices and write their IDs to `.env.local` |
| `npm run check:setup` | Test every key in `.env.local` against the real services |

Test a payment end to end: run `npm run dev` and `npm run stripe:listen`, sign in, click **Pay deposit**, and pay with card `4242 4242 4242 4242`.

---

## One-time service setup

### 1. Supabase

1. Create a project. Copy the **URL**, **publishable key** and **secret key** (Project Settings → API Keys) into your env.
2. Apply the schema. Either push it from your machine (`npx supabase link --project-ref <ref>` then `npx supabase db push`) or let the GitHub workflow do it (below).
3. **Authentication → URL Configuration**
   - Site URL: `https://yourdomain.com`
   - Redirect URLs: `https://yourdomain.com/auth/confirm**`, `http://localhost:3000/auth/confirm**`, and for Vercel previews `https://*-<your-vercel-team>.vercel.app/auth/confirm**`
4. **Authentication → Email Templates.** For both **Magic Link** and **Confirm signup**, paste `supabase/templates/magic-link.html`. It uses `token_hash` links, which work even when the email is opened on a different device or browser.
5. **Authentication → SMTP Settings.** Send auth emails through Resend: host `smtp.resend.com`, port `465`, username `resend`, password = a Resend API key, and sender = your verified domain. Supabase's built-in mailer is rate-limited and not meant for production.

### 2. Stripe

1. Create two products under **Product catalog**:
   - *Production Pilot*: a **one-time** price (e.g. $12,000) → `STRIPE_PRICE_PILOT_DEPOSIT`
   - *Support Retainer*: a **recurring monthly** price (e.g. $8,500) → `STRIPE_PRICE_RETAINER_MONTHLY`

   The amounts shown on the website come from `ENGAGEMENT_PLANS` in `src/data/content.ts`. Keep them in sync.
2. **Settings → Billing → Customer portal.** Enable it, and allow updating payment methods, viewing invoices and canceling subscriptions.
3. **Developers → Webhooks → Add endpoint**
   - URL: `https://yourdomain.com/api/stripe/webhook`
   - API version: `2026-08-26.dahlia`, the version the bundled `stripe` SDK uses. Events are serialized with the endpoint’s version.
   - Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `charge.refunded`
   - Copy the signing secret → `STRIPE_WEBHOOK_SECRET`
4. Optional: **Settings → Customer emails.** Turn on receipts for successful payments.

Do all of this in **test mode** first. Repeat in live mode for production, which gives you different keys, prices and webhook secret.

### 3. Resend

1. Add and verify a sending domain (a subdomain such as `mail.yourdomain.com` is recommended) by adding the DNS records Resend shows.
2. Create an API key with sending access → `RESEND_API_KEY`.
3. Set `EMAIL_FROM` (e.g. `Kestrel AI <hello@mail.yourdomain.com>`) and `TEAM_INBOX_EMAIL`.

---

## Deployment (GitHub + Vercel)

### GitHub

```bash
git remote add origin git@github.com:<you>/kestrel-ai.git
git push -u origin main
```

Then, under **Settings → Branches**, protect `main`: require pull requests and require the **CI / Lint, typecheck, test, build** check to pass.

Secrets for the database migration workflow (**Settings → Secrets and variables → Actions**):

| Secret | Where to get it |
| --- | --- |
| `SUPABASE_ACCESS_TOKEN` | supabase.com → Account → Access Tokens |
| `SUPABASE_DB_PASSWORD` | The database password chosen when creating the project |
| `SUPABASE_PROJECT_ID` | The project ref (from the project URL) |

The workflow runs in a GitHub **environment** named `production`. Add required reviewers there if you want to approve each migration by hand.

### Vercel

1. **Add New → Project → Import** the GitHub repository. Vercel detects Next.js automatically.
2. Add every variable from `.env.example` under **Settings → Environment Variables**:
   - **Production:** live Stripe keys and prices, plus `NEXT_PUBLIC_SITE_URL=https://yourdomain.com`.
   - **Preview:** Stripe **test** keys. Leave `NEXT_PUBLIC_SITE_URL` unset so previews use their own URL. Ideally point previews at a separate staging Supabase project as well.
3. **Settings → Domains.** Add your domain.
4. Deploy. From then on:
   - every pull request gets a preview deployment, with its URL posted on the PR
   - every merge to `main` deploys to production
   - migrations in `supabase/migrations` are applied by the GitHub workflow

**Release checklist:** keep migrations backward-compatible (add first, remove later), because the app and the migration deploy in parallel. After the first production deploy, send a test webhook from the Stripe dashboard and confirm it returns `200`.

---

## Project structure

```
src/
  app/                    routes: / (marketing), /login, /dashboard, /auth/confirm, /api/stripe/webhook
  components/
    ui/                   shadcn/ui-style primitives (Radix + CVA), styled with Kestrel tokens
    sections/             marketing page sections
    dashboard/            client-portal components
  data/content.ts         all marketing copy and plan display data
  emails/                 React Email templates (preview with npm run email:dev)
  lib/
    auth/                 sign-in / sign-out server actions
    billing/              plans, checkout & portal actions, Stripe→DB sync, webhook dispatcher
    email/                Resend wrapper
    scoping/              lead form schema (shared client/server) + server action
    supabase/             server / browser / admin / middleware clients and types
    env.ts                validated server env
  middleware.ts           session refresh + /dashboard protection
supabase/
  migrations/             SQL schema (source of truth)
  templates/              auth email templates
```

## Common changes

- **Change a price:** create a new Price in Stripe, update the `STRIPE_PRICE_*` env var in Vercel, update the display price in `src/data/content.ts`, and redeploy.
- **Add a plan:** add it to `PLANS` in `src/lib/billing/plans.ts`, add its price env var to `src/lib/env.ts` and `.env.example`, and add its copy to `ENGAGEMENT_PLANS`.
- **Change the schema:** add a new file in `supabase/migrations/`, then run `npm run db:types`.
- **Add an email:** create a template in `src/emails/`, then send it with `sendEmail` or `sendEmailSafely` from `src/lib/email/send.ts`.
