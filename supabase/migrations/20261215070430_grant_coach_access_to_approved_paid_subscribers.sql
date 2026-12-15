-- MACROS Coach access: active subscriptions with approved payments, plus existing privileged roles.
-- Customers can only read and write their own coaching records.

alter table public.macro_training_plans enable row level security;
drop policy if exists "Users can read their own training plan" on public.macro_training_plans;
drop policy if exists "Users can create their own training plan" on public.macro_training_plans;
drop policy if exists "Users can update their own training plan" on public.macro_training_plans;
drop policy if exists "Users can delete their own training plan" on public.macro_training_plans;
drop policy if exists "Eligible customers read their own training plan" on public.macro_training_plans;
drop policy if exists "Eligible customers insert their own training plan" on public.macro_training_plans;
drop policy if exists "Eligible customers update their own training plan" on public.macro_training_plans;
drop policy if exists "Eligible MACROS accounts read own training plan" on public.macro_training_plans;
drop policy if exists "Eligible MACROS accounts insert own training plan" on public.macro_training_plans;
drop policy if exists "Eligible MACROS accounts update own training plan" on public.macro_training_plans;
drop policy if exists "Eligible MACROS accounts delete own training plan" on public.macro_training_plans;

create policy "Eligible MACROS accounts read own training plan" on public.macro_training_plans for select to authenticated using (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
);

create policy "Eligible MACROS accounts insert own training plan" on public.macro_training_plans for insert to authenticated with check (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
);

create policy "Eligible MACROS accounts update own training plan" on public.macro_training_plans for update to authenticated using (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
) with check (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
);

create policy "Eligible MACROS accounts delete own training plan" on public.macro_training_plans for delete to authenticated using (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
);

alter table public.macro_coach_activity enable row level security;
drop policy if exists "Users read own coach activity" on public.macro_coach_activity;
drop policy if exists "Users insert own coach activity" on public.macro_coach_activity;
drop policy if exists "Users update own coach activity" on public.macro_coach_activity;
drop policy if exists "Users delete own coach activity" on public.macro_coach_activity;
drop policy if exists "Users read their own coach activity" on public.macro_coach_activity;
drop policy if exists "Users insert their own coach activity" on public.macro_coach_activity;
drop policy if exists "Users update their own coach activity" on public.macro_coach_activity;
drop policy if exists "Users delete their own coach activity" on public.macro_coach_activity;
drop policy if exists "Eligible MACROS accounts read own coach activity" on public.macro_coach_activity;
drop policy if exists "Eligible MACROS accounts insert own coach activity" on public.macro_coach_activity;
drop policy if exists "Eligible MACROS accounts update own coach activity" on public.macro_coach_activity;
drop policy if exists "Eligible MACROS accounts delete own coach activity" on public.macro_coach_activity;

create policy "Eligible MACROS accounts read own coach activity" on public.macro_coach_activity for select to authenticated using (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
);

create policy "Eligible MACROS accounts insert own coach activity" on public.macro_coach_activity for insert to authenticated with check (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
);

create policy "Eligible MACROS accounts update own coach activity" on public.macro_coach_activity for update to authenticated using (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
) with check (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
);

create policy "Eligible MACROS accounts delete own coach activity" on public.macro_coach_activity for delete to authenticated using (
(select auth.uid()) = user_id
and (
  exists (
    select 1 from public.user_roles ur
    where ur.user_id = (select auth.uid())
      and ur.role in ('admin','manager','super_admin')
  )
  or exists (
    select 1 from public.subscriptions s
    where s.customer_id = (select auth.uid())
      and s.status = 'active'
      and s.payment_status = 'approved'
      and (s.start_date is null or s.start_date <= current_date)
      and (s.end_date is null or s.end_date >= current_date)
  )
)
);
