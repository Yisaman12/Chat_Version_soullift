create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in ('your-admin-email@example.com');
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

drop policy if exists "admin only" on public.bookings;
create policy "admin only" on public.bookings
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());