-- =====================================================================
-- UPDATE 2: booking requests from the website.
-- Paste into Supabase -> SQL Editor -> New query, then RUN.
-- (No email to change in this one.)
-- =====================================================================
create table if not exists public.booking_requests (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text not null check (char_length(name) between 1 and 100),
  phone       text not null check (char_length(phone) between 5 and 40),
  event_type  text not null default 'Other' check (char_length(event_type) <= 40),
  location    text check (char_length(location) <= 200),
  dates       date[] not null check (array_length(dates, 1) between 1 and 14),
  notes       text check (char_length(notes) <= 1000),
  status      text not null default 'new' check (status in ('new', 'approved', 'declined'))
);

alter table public.booking_requests enable row level security;

-- Visitors may ONLY add a new request. They can never read anything.
drop policy if exists "anyone can send a request" on public.booking_requests;
create policy "anyone can send a request" on public.booking_requests
  for insert to anon, authenticated
  with check (status = 'new');

-- Admins can read and manage requests
drop policy if exists "admin manages requests" on public.booking_requests;
create policy "admin manages requests" on public.booking_requests
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

grant insert on public.booking_requests to anon;
grant select, insert, update, delete on public.booking_requests to authenticated;
grant select, insert, update, delete on public.bookings to authenticated;

-- Make Supabase notice the new table straight away
notify pgrst, 'reload schema';