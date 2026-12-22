-- Per-day customer delivery windows and subscription milestone wallet credits.
-- Customers may choose one of the two existing Bahrain delivery windows per service day.

create table if not exists public.daily_delivery_preferences (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid not null,
  menu_week_id uuid not null,
  service_date date not null,
  delivery_slot text not null check (delivery_slot in ('morning','evening')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (customer_id, subscription_id, menu_week_id, service_date)
);

alter table public.daily_delivery_preferences enable row level security;

drop policy if exists "Customers read own daily delivery preferences" on public.daily_delivery_preferences;
create policy "Customers read own daily delivery preferences"
on public.daily_delivery_preferences for select to authenticated
using (customer_id = auth.uid());

drop policy if exists "Customers insert own daily delivery preferences" on public.daily_delivery_preferences;
create policy "Customers insert own daily delivery preferences"
on public.daily_delivery_preferences for insert to authenticated
with check (
  customer_id = auth.uid()
  and exists (
    select 1 from public.subscriptions s
    where s.id = subscription_id
      and s.customer_id = auth.uid()
      and s.status = 'active'
      and s.payment_status = 'approved'
  )
);

drop policy if exists "Customers update own daily delivery preferences" on public.daily_delivery_preferences;
create policy "Customers update own daily delivery preferences"
on public.daily_delivery_preferences for update to authenticated
using (customer_id = auth.uid())
with check (
  customer_id = auth.uid()
  and exists (
    select 1 from public.subscriptions s
    where s.id = subscription_id
      and s.customer_id = auth.uid()
      and s.status = 'active'
      and s.payment_status = 'approved'
  )
);

create table if not exists public.customer_subscription_rewards (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  subscription_id uuid not null,
  milestone_number integer not null check (milestone_number > 0),
  amount_bhd numeric(10,3) not null default 10.000 check (amount_bhd = 10.000),
  earned_at date not null,
  created_at timestamptz not null default now(),
  unique (customer_id, subscription_id, milestone_number)
);

alter table public.customer_subscription_rewards enable row level security;

drop policy if exists "Customers read own subscription rewards" on public.customer_subscription_rewards;
create policy "Customers read own subscription rewards"
on public.customer_subscription_rewards for select to authenticated
using (customer_id = (select auth.uid()));

drop policy if exists "Customers insert earned subscription rewards" on public.customer_subscription_rewards;
create policy "Customers insert earned subscription rewards"
on public.customer_subscription_rewards for insert to authenticated
with check (
  customer_id = (select auth.uid())
  and amount_bhd = 10.000
  and exists (
    select 1 from public.subscriptions s
    where s.id = subscription_id
      and s.customer_id = (select auth.uid())
      and s.payment_status = 'approved'
      and s.status in ('active','expired')
      and earned_at = (s.start_date + (milestone_number * interval '3 months'))::date
      and earned_at <= least(coalesce(s.end_date, current_date), current_date)
  )
);

grant select, insert on public.customer_subscription_rewards to authenticated;
grant select, insert, update on public.daily_delivery_preferences to authenticated;

create or replace function public.refresh_customer_subscription_rewards()
returns numeric
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_customer uuid := auth.uid();
  v_balance numeric(10,3);
begin
  if v_customer is null then
    raise exception 'Authentication required';
  end if;

  insert into public.customer_subscription_rewards
    (customer_id, subscription_id, milestone_number, amount_bhd, earned_at)
  select
    s.customer_id,
    s.id,
    milestone.n,
    10.000,
    (s.start_date + (milestone.n * interval '3 months'))::date
  from public.subscriptions s
  cross join lateral generate_series(
    1,
    greatest(0, floor(
      extract(year from age(least(coalesce(s.end_date, current_date), current_date), s.start_date)) * 12
      + extract(month from age(least(coalesce(s.end_date, current_date), current_date), s.start_date))
    )::integer / 3)
  ) as milestone(n)
  where s.customer_id = v_customer
    and s.payment_status = 'approved'
    and s.status in ('active','expired')
    and s.start_date is not null
    and s.start_date <= current_date
    and (s.start_date + (milestone.n * interval '3 months'))::date
      <= least(coalesce(s.end_date, current_date), current_date)
  on conflict (customer_id, subscription_id, milestone_number) do nothing;

  select coalesce(sum(amount_bhd),0)::numeric(10,3)
    into v_balance
  from public.customer_subscription_rewards
  where customer_id = v_customer;

  return v_balance;
end;
$$;

revoke all on function public.refresh_customer_subscription_rewards() from public;
grant execute on function public.refresh_customer_subscription_rewards() to authenticated;
