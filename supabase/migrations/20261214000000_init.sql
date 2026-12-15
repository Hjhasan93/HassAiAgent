-- Kestrel AI — initial schema
-- Principle: users can READ their own rows via RLS; all WRITES to billing and lead
-- tables happen server-side with the secret (service-role) key.

-- ─── helpers ────────────────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── profiles ───────────────────────────────────────────────────────────────
create table public.profiles (
  id                  uuid primary key references auth.users (id) on delete cascade,
  email               text not null,
  full_name           text,
  company             text,
  stripe_customer_id  text unique,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

create policy "Users read own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

create policy "Users update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Users may only edit descriptive columns — never email or stripe_customer_id.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, company) on public.profiles to authenticated;

-- Create a profile for every new auth user.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profile email in sync when a user changes it.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = new.email where id = new.id;
  return new;
end;
$$;

create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

-- ─── scoping_requests (leads) ───────────────────────────────────────────────
create table public.scoping_requests (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references auth.users (id) on delete set null,
  email       text not null,
  company     text not null check (char_length(company) between 1 and 120),
  focus_area  text not null check (focus_area in
                ('Autonomous Agent', 'Enterprise RAG', 'Fine-Tuning & Evals', 'Security & Guardrails')),
  status      text not null default 'new' check (status in ('new', 'contacted', 'qualified', 'closed')),
  created_at  timestamptz not null default now()
);

create index scoping_requests_email_created_idx on public.scoping_requests (email, created_at desc);
create index scoping_requests_user_idx on public.scoping_requests (user_id);

alter table public.scoping_requests enable row level security;

-- Clients see requests they submitted signed-in, or earlier with the same (verified) email.
create policy "Users read own scoping requests"
  on public.scoping_requests for select to authenticated
  using (
    (select auth.uid()) = user_id
    or email = lower((select auth.jwt() ->> 'email'))
  );

-- ─── payments ───────────────────────────────────────────────────────────────
create table public.payments (
  id                          uuid primary key default gen_random_uuid(),
  user_id                     uuid not null references auth.users (id) on delete cascade,
  kind                        text not null check (kind in ('pilot_deposit', 'retainer')),
  status                      text not null default 'paid' check (status in ('paid', 'refunded')),
  amount                      bigint not null check (amount >= 0),   -- minor units (cents)
  currency                    text not null,
  description                 text,
  receipt_url                 text,
  stripe_checkout_session_id  text unique,
  stripe_invoice_id           text unique,
  stripe_payment_intent_id    text,
  created_at                  timestamptz not null default now()
);

create index payments_user_created_idx on public.payments (user_id, created_at desc);
create index payments_payment_intent_idx on public.payments (stripe_payment_intent_id);

alter table public.payments enable row level security;

create policy "Users read own payments"
  on public.payments for select to authenticated
  using ((select auth.uid()) = user_id);

-- ─── subscriptions ──────────────────────────────────────────────────────────
create table public.subscriptions (
  id                    text primary key,                       -- Stripe subscription id
  user_id               uuid not null references auth.users (id) on delete cascade,
  status                text not null,                          -- Stripe status, verbatim
  price_id              text,
  current_period_end    timestamptz,
  cancel_at_period_end  boolean not null default false,
  canceled_at           timestamptz,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create index subscriptions_user_idx on public.subscriptions (user_id);

create trigger subscriptions_set_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;

create policy "Users read own subscriptions"
  on public.subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

-- ─── stripe_events (webhook idempotency) ────────────────────────────────────
create table public.stripe_events (
  id            text primary key,
  type          text not null,
  processed_at  timestamptz not null default now()
);

alter table public.stripe_events enable row level security;
-- No policies: only the service role can read or write.
