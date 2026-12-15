-- Admin account deletion is permitted only via the authenticated Edge Function.
-- That function checks the additional server-side security code and prevents deleting the last admin.
create or replace function public.admin_purge_customer(p_user_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_user_id is null then raise exception 'User ID is required'; end if;
  delete from public.notifications where customer_id=p_user_id;
  delete from public.weekly_delivery_preferences where customer_id=p_user_id;
  delete from public.delivery_records where customer_id=p_user_id;
  delete from public.meal_selections where customer_id=p_user_id;
  delete from public.payments where customer_id=p_user_id;
  delete from public.reviews where customer_id=p_user_id;
  delete from public.promo_code_redemptions where customer_id=p_user_id;
  delete from public.referral_redemptions where referrer_customer_id=p_user_id or referred_customer_id=p_user_id;
  delete from public.referral_codes where owner_customer_id=p_user_id;
  delete from public.subscriptions where customer_id=p_user_id;
  delete from public.user_roles where user_id=p_user_id;
end; $$;
revoke all on function public.admin_purge_customer(uuid) from public, anon, authenticated;
grant execute on function public.admin_purge_customer(uuid) to service_role;
