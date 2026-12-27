-- Fixed prices, hourly bookings and Stripe payments for clean.movexlogistics.fi. Only adds columns.
alter table public.cleaning_requests
  add column if not exists pay_choice text not null default 'quote' check (pay_choice in ('quote', 'after', 'now')),
  add column if not exists pricing text check (pricing in ('fixed', 'hours')),
  add column if not exists hours int check (hours between 1 and 8),
  add column if not exists condition text check (condition in ('normal', 'heavy')),
  add column if not exists extras text[] not null default '{}',
  add column if not exists supplies text check (supplies in ('own', 'bring')),
  add column if not exists new_address text check (char_length(new_address) <= 200),
  add column if not exists price_cents int,
  add column if not exists payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending', 'paid')),
  add column if not exists stripe_session_id text,
  add column if not exists paid_cents int,
  add column if not exists paid_at timestamptz,
  add column if not exists paid_email_sent boolean not null default false;
