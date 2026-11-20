-- =====================================================================
-- UPDATE 3: packages. Paste into Supabase -> SQL Editor -> New query, RUN.
-- (Run supabase-update-2.sql first if you haven't.)
-- =====================================================================
alter table public.booking_requests
  add column if not exists package_name  text check (char_length(package_name) <= 80),
  add column if not exists package_price numeric(12,2) check (package_price >= 0);

notify pgrst, 'reload schema';