-- Kostitch giveaway sign-ups
-- Run once in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- The website can ADD entries but can never READ them. You read them in the
-- Supabase dashboard (Table Editor or SQL Editor), which bypasses these rules.

create table if not exists public.giveaway_entries (
  id                 uuid primary key default gen_random_uuid(),
  created_at         timestamptz not null default now(),
  source             text not null,
  first_name         text not null check (char_length(first_name) between 1 and 80),
  last_name          text not null check (char_length(last_name) between 1 and 80),
  email              text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone              text check (phone is null or phone ~ '^\+1[0-9]{10}$'),
  birth_month        smallint check (birth_month between 1 and 12),
  interests          text[] not null default '{}',
  email_opt_in       boolean not null default false,
  sms_opt_in         boolean not null default false,
  email_consent_text text,
  sms_consent_text   text,
  consent_version    text not null,
  is_adult           boolean not null check (is_adult),
  page_url           text,
  user_agent         text,
  -- Consent records must hold together:
  constraint sms_needs_phone   check (not sms_opt_in or phone is not null),
  constraint sms_needs_text    check (not sms_opt_in or sms_consent_text is not null),
  constraint email_needs_text  check (not email_opt_in or email_consent_text is not null),
  -- Opt-outs you record later (STOP replies, unsubscribes) go here, not by deleting rows:
  email_opted_out_at timestamptz,
  sms_opted_out_at   timestamptz
);

-- One entry per person (by email, and by phone when given).
create unique index if not exists giveaway_entries_email_uniq
  on public.giveaway_entries (source, lower(email));
create unique index if not exists giveaway_entries_phone_uniq
  on public.giveaway_entries (source, phone) where phone is not null;

alter table public.giveaway_entries enable row level security;

-- Public website: insert only. No select/update/delete policy = nobody outside
-- the dashboard can read or change entries.
drop policy if exists "website can add entries" on public.giveaway_entries;
create policy "website can add entries"
  on public.giveaway_entries
  for insert
  to anon
  with check (
    email_opted_out_at is null
    and sms_opted_out_at is null
    and char_length(coalesce(user_agent, '')) <= 500
  );

grant insert on public.giveaway_entries to anon;


-- ─────────────────────────────────────────────────────────────
-- Handy queries (run in the SQL Editor when you need them)
-- ─────────────────────────────────────────────────────────────

-- How many entries so far:
-- select count(*) from giveaway_entries where source = 'majestic-life-popup-2026';

-- Pick the winner (random) on Dec 28 — screenshot the result for your records:
-- select first_name, last_name, email, phone, created_at
-- from giveaway_entries
-- where source = 'majestic-life-popup-2026'
-- order by random() limit 1;

-- Email list to import into your email tool (opted in, not unsubscribed):
-- select first_name, last_name, email, birth_month, interests, created_at as consent_date
-- from giveaway_entries
-- where email_opt_in and email_opted_out_at is null;

-- Text list to import into your SMS tool (opted in, not opted out):
-- select first_name, last_name, phone, created_at as consent_date, consent_version
-- from giveaway_entries
-- where sms_opt_in and sms_opted_out_at is null;

-- This month's birthdays (for the birthday-month discount):
-- select first_name, email, phone, email_opt_in, sms_opt_in
-- from giveaway_entries
-- where birth_month = extract(month from now())
--   and (email_opt_in or sms_opt_in);
