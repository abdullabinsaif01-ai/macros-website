drop policy if exists "Managers read all daily delivery preferences" on public.daily_delivery_preferences;
create policy "Managers read all daily delivery preferences"
on public.daily_delivery_preferences for select to authenticated
using (public.is_admin() or public.is_manager());
