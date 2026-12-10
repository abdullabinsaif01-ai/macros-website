-- Customer training programs are private to the owning eligible MACROS account.
create table if not exists public.macro_training_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.macro_training_plans enable row level security;
revoke all on public.macro_training_plans from anon;
grant select, insert, update on public.macro_training_plans to authenticated;

drop policy if exists "Users can read their own training plan" on public.macro_training_plans;
drop policy if exists "Managers can read their own training plan" on public.macro_training_plans;
drop policy if exists "Eligible customers read their own training plan" on public.macro_training_plans;
create policy "Eligible customers read their own training plan"
  on public.macro_training_plans for select to authenticated
  using (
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
          and (s.end_date is null or s.end_date >= current_date)
      )
    )
  );

drop policy if exists "Users can insert their own training plan" on public.macro_training_plans;
drop policy if exists "Managers can insert their own training plan" on public.macro_training_plans;
drop policy if exists "Eligible customers insert their own training plan" on public.macro_training_plans;
create policy "Eligible customers insert their own training plan"
  on public.macro_training_plans for insert to authenticated
  with check (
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
          and (s.end_date is null or s.end_date >= current_date)
      )
    )
  );

drop policy if exists "Users can update their own training plan" on public.macro_training_plans;
drop policy if exists "Managers can update their own training plan" on public.macro_training_plans;
drop policy if exists "Eligible customers update their own training plan" on public.macro_training_plans;
create policy "Eligible customers update their own training plan"
  on public.macro_training_plans for update to authenticated
  using (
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
          and (s.end_date is null or s.end_date >= current_date)
      )
    )
  )
  with check (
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
          and (s.end_date is null or s.end_date >= current_date)
      )
    )
  );
