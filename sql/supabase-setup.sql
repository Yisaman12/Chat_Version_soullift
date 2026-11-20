-- =====================================================================
-- Soul Lift booking database. Paste ALL of this into
-- Supabase -> SQL Editor -> New query, then press RUN.
--
-- BEFORE YOU RUN: replace  yishakdaniel4@gmail.com  (2 places below)
-- with the email you will use to log in to the admin dashboard
-- (use lowercase letters).
-- =====================================================================

-- 1. The table: one row = one booked day
create table if not exists public.bookings (
  id          uuid primary key default gen_random_uuid(),
  event_date  date not null,
  client_name text not null,
  event_type  text not null default 'Wedding',
  location    text,
  price       numeric(12,2) not null default 0,   -- price for this day
  deposit     numeric(12,2) not null default 0,   -- deposit already paid
  status      text not null default 'confirmed' check (status in ('confirmed','cancelled')),
  notes       text,
  created_at  timestamptz not null default now()
);

-- A day can only have ONE confirmed booking (cancelled ones don't count,
-- so a cancelled day becomes free again automatically).
create unique index if not exists one_confirmed_booking_per_day
  on public.bookings (event_date) where status = 'confirmed';

-- 2. Security: only the admin can read or change bookings
alter table public.bookings enable row level security;

drop policy if exists "admin only" on public.bookings;
create policy "admin only" on public.bookings
  for all to authenticated
  using      (lower(auth.jwt() ->> 'email') in ('yishakdaniel4@gmail.com'))
  with check (lower(auth.jwt() ->> 'email') in ('yishakdaniel4@gmail.com'));

-- 3. What visitors can see: ONLY the list of occupied future dates
--    (no names, no prices)
create or replace function public.get_booked_dates()
returns setof date
language sql stable security definer set search_path = public
as $$
  select event_date from public.bookings
  where status = 'confirmed' and event_date >= current_date
  order by event_date;
$$;

revoke all on function public.get_booked_dates() from public;
grant execute on function public.get_booked_dates() to anon, authenticated;
