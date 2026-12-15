alter table public.profiles
  add column if not exists account_status text not null default 'active',
  add column if not exists deactivated_at timestamptz;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname='profiles_account_status_check'
      and conrelid='public.profiles'::regclass
  ) then
    alter table public.profiles
      add constraint profiles_account_status_check
      check (account_status in ('active','deactivated'));
  end if;
end $$;

create or replace function public.admin_purge_customer(p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_user_id is null then
    raise exception 'User ID is required';
  end if;

  if exists (
    select 1 from public.user_roles
    where user_id=p_user_id and role='admin'
  ) then
    raise exception 'Administrator accounts cannot be permanently deleted from customer management';
  end if;

  delete from public.notifications where customer_id=p_user_id;
  delete from public.weekly_delivery_preferences where customer_id=p_user_id;
  delete from public.delivery_records where customer_id=p_user_id;
  delete from public.meal_selections where customer_id=p_user_id;
  delete from public.payments where customer_id=p_user_id;
  delete from public.reviews where customer_id=p_user_id;
  delete from public.promo_code_redemptions where customer_id=p_user_id;
  delete from public.referral_redemptions
    where referrer_customer_id=p_user_id or referred_customer_id=p_user_id;
  delete from public.referral_codes where owner_customer_id=p_user_id;
  delete from public.subscriptions where customer_id=p_user_id;
  delete from public.user_roles where user_id=p_user_id;
end;
$$;

revoke all on function public.admin_purge_customer(uuid) from public, anon, authenticated;
grant execute on function public.admin_purge_customer(uuid) to service_role;
