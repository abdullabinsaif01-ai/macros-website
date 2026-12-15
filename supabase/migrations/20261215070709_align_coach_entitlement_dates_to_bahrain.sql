-- Keep Coach subscription date checks aligned with Bahrain business time.
drop policy if exists "Eligible MACROS accounts read own training plan" on public.macro_training_plans;
create policy "Eligible MACROS accounts read own training plan" on public.macro_training_plans for select to authenticated using ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
));
drop policy if exists "Eligible MACROS accounts insert own training plan" on public.macro_training_plans;
create policy "Eligible MACROS accounts insert own training plan" on public.macro_training_plans for insert to authenticated with check ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
));
drop policy if exists "Eligible MACROS accounts update own training plan" on public.macro_training_plans;
create policy "Eligible MACROS accounts update own training plan" on public.macro_training_plans for update to authenticated using ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
)) with check ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
));
drop policy if exists "Eligible MACROS accounts delete own training plan" on public.macro_training_plans;
create policy "Eligible MACROS accounts delete own training plan" on public.macro_training_plans for delete to authenticated using ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
));
drop policy if exists "Eligible MACROS accounts read own coach activity" on public.macro_coach_activity;
create policy "Eligible MACROS accounts read own coach activity" on public.macro_coach_activity for select to authenticated using ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
));
drop policy if exists "Eligible MACROS accounts insert own coach activity" on public.macro_coach_activity;
create policy "Eligible MACROS accounts insert own coach activity" on public.macro_coach_activity for insert to authenticated with check ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
));
drop policy if exists "Eligible MACROS accounts update own coach activity" on public.macro_coach_activity;
create policy "Eligible MACROS accounts update own coach activity" on public.macro_coach_activity for update to authenticated using ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
)) with check ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
));
drop policy if exists "Eligible MACROS accounts delete own coach activity" on public.macro_coach_activity;
create policy "Eligible MACROS accounts delete own coach activity" on public.macro_coach_activity for delete to authenticated using ((select auth.uid()) = user_id
and (
 exists (select 1 from public.user_roles ur where ur.user_id=(select auth.uid()) and ur.role in ('admin','manager','super_admin'))
 or exists (select 1 from public.subscriptions s
   where s.customer_id=(select auth.uid())
     and s.status='active' and s.payment_status='approved'
     and (s.start_date is null or s.start_date <= (now() at time zone 'Asia/Bahrain')::date)
     and (s.end_date is null or s.end_date >= (now() at time zone 'Asia/Bahrain')::date))
));
