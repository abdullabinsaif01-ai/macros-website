-- Training Coach drafts are private to each authenticated MACROS account.
-- The UI exposes the Coach only to users with admin/manager/super_admin roles.
create table if not exists public.macro_training_plans (
  user_id uuid primary key references auth.users(id) on delete cascade,
  payload jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.macro_training_plans enable row level security;
revoke all on public.macro_training_plans from anon;
grant select, insert, update on public.macro_training_plans to authenticated;

drop policy if exists "Users can read their own training plan" on public.macro_training_plans;
create policy "Users can read their own training plan"
  on public.macro_training_plans for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own training plan" on public.macro_training_plans;
create policy "Users can insert their own training plan"
  on public.macro_training_plans for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own training plan" on public.macro_training_plans;
create policy "Users can update their own training plan"
  on public.macro_training_plans for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
