# Setup guide — from zero to a working test payment

Follow the steps in order. Each one ends with a ✅ check, so you know it worked before moving on.

You'll need about an hour. Everything here uses **test mode**: no real money moves until step 8.

| Step | What | Time |
| --- | --- | --- |
| 0 | Switch to Node 22 | 2 min |
| 1 | Supabase (sign-in + database) | 15 min |
| 2 | Stripe (payments) | 15 min |
| 3 | Resend (emails) | 10 min (+ DNS wait) |
| 4 | Check everything | 1 min |
| 5 | **Test it end to end, including a test payment** | 10 min |
| 6 | Put it online with Vercel | 15 min |
| 7 | GitHub settings | 5 min |
| 8 | Going live with real payments | when ready |

All commands run in a terminal **in the project folder** (`C:\Users\m101\my-project`). In VS Code, open one with **Terminal → New Terminal**.

---

## Step 0 — Switch to Node 22

You already have nvm for Windows with Node 22 installed. You just need to switch to it.

1. Open **PowerShell as administrator** (Start menu → type `PowerShell` → right-click → *Run as administrator*). nvm needs admin rights to switch versions.
2. Run:
   ```powershell
   nvm use 22.12.0
   ```
3. **Close and reopen VS Code** (and any terminals), so they pick up the new version.
4. In the VS Code terminal, reinstall the project's packages under the new version:
   ```powershell
   node -v          # should print v22.12.0
   Remove-Item -Recurse -Force node_modules
   npm install
   ```

✅ `node -v` prints `v22.12.0`.

> Switching back later is just `nvm use 18.20.8`. Node 18 is end-of-life, though; other projects should move too.

---

## Step 1 — Supabase (sign-in and database)

### 1.1 Create the project

1. Go to **https://supabase.com** → *Start your project* → sign in (GitHub sign-in is easiest).
2. Click **New project**.
   - **Name:** `kestrel-ai`
   - **Database password:** click *Generate a password* and **save it in your password manager**. You need it in 1.3.
   - **Region:** the one closest to your clients (e.g. *East US*).
3. Click **Create new project** and wait about a minute for it to finish.

### 1.2 Copy the keys into `.env.local`

1. In VS Code, create your local settings file from the template:
   ```powershell
   Copy-Item .env.example .env.local
   ```
   `.env.local` holds your secrets. Git ignores it, so it never gets uploaded.
2. In Supabase, open **Project Settings** (gear icon, bottom left) → **API Keys**.
3. Fill in `.env.local`:

   | In `.env.local` | Where to find it in Supabase |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | **Project Settings → Data API → Project URL**, e.g. `https://abcdefgh.supabase.co` |
   | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **API Keys → Publishable key** (starts with `sb_publishable_`) |
   | `SUPABASE_SECRET_KEY` | **API Keys → Secret keys** → click the eye icon to reveal (starts with `sb_secret_`) |

   > If you only see keys named `anon` and `service_role`, click **Create new API keys**. The old ones also work: `anon` goes in the publishable slot, `service_role` in the secret slot.

### 1.3 Create the database tables

This runs the SQL file in `supabase/migrations/` against your project. In the VS Code terminal:

```powershell
npx supabase login                                  # opens your browser; click "Authorize"
npx supabase link --project-ref YOUR_PROJECT_REF    # asks for the database password from 1.1
npx supabase db push                                # type Y to confirm
```

`YOUR_PROJECT_REF` is the part of your project URL before `.supabase.co` (e.g. `abcdefgh`).

✅ In Supabase, **Table Editor** shows `profiles`, `scoping_requests`, `payments`, `subscriptions` and `stripe_events`.

### 1.4 Tell Supabase where your site lives

**Authentication → URL Configuration**:

- **Site URL:** `http://localhost:3000` (you'll change this to your real domain in step 6)
- **Redirect URLs** → *Add URL*: `http://localhost:3000/auth/confirm**`

Click **Save**.

### 1.5 Use the branded sign-in email

**Authentication → Emails → Templates**. Do this for **both** the *Magic Link* and the *Confirm signup* templates:

1. **Subject:** `Sign in to Kestrel AI`
2. **Body:** delete everything, then paste the whole contents of `supabase/templates/magic-link.html` from this project.
3. Click **Save**.

> Why both? New users get *Confirm signup* the first time, and returning users get *Magic Link*.

✅ Supabase is ready. (Sending its emails through Resend comes in step 3.4.)

---

## Step 2 — Stripe (payments)

### 2.1 Create an account and stay in test mode

1. Go to **https://dashboard.stripe.com/register** and create an account. You don't need to activate payments or add bank details yet.
2. Make sure you're in **test mode**: the top of the dashboard shows *Test mode* or *Sandbox*. If not, use the account switcher (top left) to open a sandbox, or flip the *Test mode* toggle.

### 2.2 Copy the secret key and create the prices

1. Click **Developers** (bottom left) → **API keys**.
2. Next to **Secret key**, click *Reveal* and copy it. It starts with `sk_test_`.
3. Paste it into `.env.local` as `STRIPE_SECRET_KEY=sk_test_...`
4. In the terminal, run:
   ```powershell
   npm run setup:stripe
   ```
   This creates the *Production Pilot* ($12,000 one-time) and *Support Retainer* ($8,500/month) prices and writes their IDs into `.env.local` for you. To use different amounts: `npm run setup:stripe -- --pilot=15000 --retainer=9000`. If you change the amounts, also update the prices shown on the website in `src/data/content.ts` (`ENGAGEMENT_PLANS`).

✅ The command prints two green ✔ lines, and **Product catalog** in Stripe shows both products.

### 2.3 Turn on the customer billing portal

This is the page clients use to update their card or cancel the retainer.

1. Go to **Settings** (gear, top right) → **Billing** → **Customer portal**.
2. Make sure these are on: *Invoice history*, *Customer information → update*, *Payment methods → update*, *Subscriptions → cancel* (choose *at end of billing period*).
3. Click **Save** (or *Activate test link*).

### 2.4 Install the Stripe CLI (to receive test webhooks on your computer)

Stripe tells the app "payment succeeded" by calling a webhook. On your laptop, the Stripe CLI forwards those calls to `localhost`.

```powershell
winget install Stripe.StripeCli
```

Close and reopen the terminal, then:

```powershell
stripe login        # opens your browser; click "Allow access"
```

### 2.5 Get the local webhook secret

```powershell
npm run stripe:listen
```

It prints `Ready! Your webhook signing secret is whsec_...`. Copy that value into `.env.local` as `STRIPE_WEBHOOK_SECRET`, then stop the listener with **Ctrl + C**. You'll start it again in step 5.

> This secret is for local testing only. Production gets a different one in step 6.

✅ Stripe is ready.

---

## Step 3 — Resend (emails)

### 3.1 Choose how you'll send

- **Option A — you own a domain (recommended).** Emails come from e.g. `hello@mail.yourdomain.com` and reach anyone.
- **Option B — no domain yet (testing only).** Use Resend's shared test address. Emails can **only be delivered to the email address you signed up to Resend with.** That's fine for testing everything below.

### 3.2 Create the account and API key

1. Sign up at **https://resend.com**.
2. **Option A:** go to **Domains → Add domain** and enter a subdomain such as `mail.yourdomain.com`. Resend shows 3–4 DNS records. Add them where you bought your domain (GoDaddy, Namecheap, Cloudflare, …) under *DNS settings*, then click **Verify**. It can take a few minutes, occasionally a few hours.
3. Go to **API Keys → Create API key** → name `kestrel-local`, permission *Sending access* → **Add**, then copy the key (starts with `re_`).

### 3.3 Fill in `.env.local`

```ini
RESEND_API_KEY=re_...

# Option A
EMAIL_FROM="Kestrel AI <hello@mail.yourdomain.com>"
TEAM_INBOX_EMAIL=you@yourdomain.com

# Option B (testing only — both must be YOUR Resend sign-up email)
EMAIL_FROM="Kestrel AI <onboarding@resend.dev>"
TEAM_INBOX_EMAIL=your-resend-signup@email.com
```

`TEAM_INBOX_EMAIL` is where new-lead alerts go.

### 3.4 Send Supabase's sign-in emails through Resend (Option A only)

Supabase's built-in email sender only delivers to members of your Supabase team, and only a few emails per hour. That's fine for testing yourself, but your clients won't get sign-in links until you do this.

In Supabase: **Authentication → Emails → SMTP Settings** → enable **Custom SMTP**:

| Field | Value |
| --- | --- |
| Sender email | `hello@mail.yourdomain.com` |
| Sender name | `Kestrel AI` |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | a Resend API key (you can reuse the one from 3.2) |

Click **Save**.

✅ Resend is ready.

---

## Step 4 — Check everything

```powershell
npm run check:setup
```

This tests each key against the real services and says exactly what to fix. Re-run it until there are no red ✖ lines. Yellow ⚠ warnings are worth reading, but they don't block testing.

---

## Step 5 — Test it end to end (including a test payment)

You need **two terminals** side by side. In VS Code, click the split icon in the terminal panel.

**Terminal 1** (the website):
```powershell
npm run dev
```

**Terminal 2** (forwards Stripe events to your site):
```powershell
npm run stripe:listen
```

Keep both running. Open **http://localhost:3000** in your browser.

### 5.1 Scoping form → emails

1. Scroll to **Ready to ship production AI?** and pick a focus area.
2. Enter **your own email** (with Option B, your Resend sign-up email) and a company name → **Request Technical Scoping**.

✅ The form shows "Architecture brief queued." Your inbox gets the confirmation email, `TEAM_INBOX_EMAIL` gets the lead alert, and the request appears in Supabase **Table Editor → scoping_requests**.

### 5.2 Sign in

1. Scroll to **Engagement Models** → click **Reserve a pilot slot**.
2. You land on the sign-in page. Enter your email → **Email me a sign-in link**.
3. Open the email → click **Sign in to Kestrel AI**.

✅ You land on the **client portal** (`/dashboard`), and the *Production Pilot* card is highlighted.

> No email after 2 minutes? Check spam. Make sure you used an address on your Supabase team (or finished step 3.4), and that the redirect URL from 1.4 is saved.

### 5.3 Make a test payment 💳

1. On the *Production Pilot* card, click **Pay deposit with Stripe**.
2. You're now on Stripe's checkout page, which says **Test mode** at the top. Fill it in with these **fake test details**. Stripe test mode never charges a real card:

   | Field | Enter |
   | --- | --- |
   | Email | (pre-filled) |
   | Card number | `4242 4242 4242 4242` |
   | Expiry | any future date, e.g. `12 / 34` |
   | CVC | any 3 digits, e.g. `123` |
   | Name | anything |
   | Country / ZIP | anything, e.g. `United States`, `12345` |

3. Click **Pay**.

✅ What you should see:
- You're sent back to the portal with a green **"Payment received — thank you."** banner.
- The *Production Pilot* card says **Reserved**, and **Payment history** shows **$12,000**.
- **Terminal 2** shows lines like `checkout.session.completed ... [200]`. The `200` means your app processed it.
- You get the **"Your Kestrel production pilot is reserved"** email.
- In Stripe (test mode), **Payments** lists the $12,000 payment.

### 5.4 Test the retainer and the billing portal

1. Click **Start retainer** → pay with the same `4242 4242 4242 4242` card.
2. Back in the portal, the retainer shows **Active** with a renewal date, and you get the **"retainer is active"** email.
3. Click **Manage billing**. Stripe's portal opens. Try **Cancel subscription** → confirm → **Return to Kestrel AI**.

✅ The retainer card now says it **ends** on the renewal date instead of renewing.

### 5.5 Try the "unhappy" paths (optional)

Use these test cards at checkout to see how failures look:

| Card number | What happens |
| --- | --- |
| `4000 0000 0000 0002` | Card declined. Stripe shows an error and nothing is recorded |
| `4000 0025 0000 3155` | Asks for 3-D Secure authentication. Click *Complete* in the popup |
| `4000 0000 0000 9995` | Insufficient funds |

To start over, sign in with a different email address. Each email is a separate client.

### Troubleshooting

| Symptom | Fix |
| --- | --- |
| Error page mentioning "Invalid or missing environment variables" | Something in `.env.local` is empty. Run `npm run check:setup`. Restart `npm run dev` after editing `.env.local` |
| Paid, but the portal didn't update and Terminal 2 shows `[400]` | `STRIPE_WEBHOOK_SECRET` doesn't match. Copy the `whsec_…` that `npm run stripe:listen` prints, then restart `npm run dev` |
| Terminal 2 shows `[500]` | Look at Terminal 1 for the red error. Usually the database step (1.3) was skipped |
| "Manage billing" errors | Do step 2.3 (save the customer portal settings) |
| Sign-in link says "expired" | Links work once and expire after 1 hour. Request a new one |

---

## Step 6 — Put it online with Vercel

Your code is already on GitHub at **https://github.com/Hjhasan93/HassAiAgent**.

### 6.1 Import the project

1. Go to **https://vercel.com** → *Sign up* → **Continue with GitHub**.
2. **Add New… → Project** → find **HassAiAgent** → **Import**. (If it's not listed, click *Adjust GitHub App Permissions* and give Vercel access to the repo.)
3. Before clicking Deploy, open **Environment Variables** and add every line from your `.env.local`, **except**:
   - `NEXT_PUBLIC_SITE_URL`: leave it out for now
   - `STRIPE_WEBHOOK_SECRET`: put a placeholder `whsec_placeholder` for now (the real one comes in 6.2)

   > Tip: you can paste the whole contents of `.env.local` into the first *Key* box, and Vercel splits it into separate variables.
4. Click **Deploy**. When it finishes you get a URL such as `https://hass-ai-agent.vercel.app`.

### 6.2 Point Stripe at the live site (still test mode)

1. In Stripe (test mode): **Developers → Webhooks → Add endpoint** (or *Add destination*).
2. **Endpoint URL:** `https://YOUR-VERCEL-URL/api/stripe/webhook`
   **API version:** choose **`2026-08-26.dahlia`** (the newest). The app expects this event format. An older version would send events in a shape the app doesn’t read.
3. **Events to send:** click *Select events* and tick:
   `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.paid`, `charge.refunded`
4. Save, then open the endpoint and **reveal the Signing secret** (`whsec_…`).
5. In Vercel: **Settings → Environment Variables** → edit `STRIPE_WEBHOOK_SECRET` → paste it. Also add `NEXT_PUBLIC_SITE_URL` = your Vercel URL, **Production** environment only.
6. **Deployments** → the latest one → **⋯ → Redeploy**. Variables only take effect on a new deploy.

### 6.3 Tell Supabase about the live site

**Authentication → URL Configuration**:

- **Site URL:** your Vercel URL (later, your own domain)
- **Redirect URLs** → add `https://YOUR-VERCEL-URL/auth/confirm**`. To make sign-in work on preview deployments too, also add `https://*-YOUR-TEAM-SLUG.vercel.app/**` (copy the team slug from the end of any preview URL Vercel shows you, e.g. `…-git-feature-abc-YOUR-TEAM-SLUG.vercel.app`).

✅ Repeat step 5 on the Vercel URL. In Stripe → **Webhooks → your endpoint**, the event deliveries show **200**.

### 6.4 Your own domain (optional)

Vercel → **Settings → Domains** → add `yourdomain.com` and follow its DNS instructions. Then update `NEXT_PUBLIC_SITE_URL`, the Stripe webhook URL, and the Supabase Site URL and Redirect URLs to the new domain, and redeploy.

---

## Step 7 — GitHub settings

### 7.1 Automatic database updates

When you change files in `supabase/migrations/`, GitHub applies them to your database automatically. It needs three secrets: **GitHub repo → Settings → Secrets and variables → Actions → New repository secret**:

| Name | Value |
| --- | --- |
| `SUPABASE_ACCESS_TOKEN` | supabase.com → your avatar → **Account preferences → Access Tokens** → *Generate new token* |
| `SUPABASE_DB_PASSWORD` | the database password from step 1.1 |
| `SUPABASE_PROJECT_ID` | your project ref (e.g. `abcdefgh`) |

Then go to **Settings → Environments → New environment** → name it `production`. Optionally add yourself as a *required reviewer*, so you approve each database change.

### 7.2 Protect the main branch

**Settings → Branches → Add branch ruleset** (or *Add rule*) for `main`:
- ✅ Require a pull request before merging
- ✅ Require status checks to pass → add **Lint, typecheck, test, build**

From now on: make changes on a branch → open a pull request → CI checks it and Vercel posts a preview link → merge → it goes live automatically.

---

## Step 8 — Going live with real payments

Do this only when you're ready to take real money.

1. **Stripe:** finish **Activate account** (business details and bank account). Switch the dashboard to **live mode**.
2. Create the live prices. Copy your **live** secret key (`sk_live_…`), then in PowerShell:
   ```powershell
   $env:STRIPE_SECRET_KEY="sk_live_..."; npm run setup:stripe -- --live
   Remove-Item Env:STRIPE_SECRET_KEY
   ```
   It prints two `STRIPE_PRICE_…=price_…` lines. It does **not** touch `.env.local`.
3. In live mode, repeat **2.3** (customer portal) and **6.2** (webhook endpoint → new live `whsec_…`).
4. In **Vercel → Environment Variables**, set the **Production** values for `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and both `STRIPE_PRICE_…` to the live ones. Keep the **Preview** environment on test keys, so previews never charge real cards.
5. Make sure step **3.4** (Supabase sending through Resend) is done with a verified domain.
6. Replace the placeholder content (client logos, testimonials, metrics, prices) in `src/data/content.ts`.
7. Redeploy, then make one real small purchase yourself and refund it from the Stripe dashboard. The portal shows it as **Refunded**.
