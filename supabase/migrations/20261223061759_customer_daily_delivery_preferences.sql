-- Keep one delivery-window choice per customer, subscription and service date.
alter table public.daily_delivery_preferences
  add constraint daily_delivery_preferences_subscription_id_fkey
  foreign key (subscription_id) references public.subscriptions(id) on delete cascade;

alter table public.daily_delivery_preferences
  add constraint daily_delivery_preferences_menu_week_id_fkey
  foreign key (menu_week_id) references public.menu_weeks(id) on delete cascade;

create unique index daily_delivery_preferences_customer_subscription_date_uidx
  on public.daily_delivery_preferences(customer_id, subscription_id, service_date);

create or replace function public.validate_daily_delivery_preference()
returns trigger
language plpgsql
set search_path = public, pg_temp
as $$
declare
  v_status text;
  v_payment_status text;
  v_fulfillment text;
  v_week_start date;
  v_week_end date;
  v_deadline timestamptz;
begin
  select status, payment_status, fulfillment_type
    into v_status, v_payment_status, v_fulfillment
  from public.subscriptions
  where id = new.subscription_id and customer_id = new.customer_id;

  if not found then
    raise exception 'Subscription does not belong to this customer.';
  end if;
  if v_status <> 'active' or v_payment_status <> 'approved' or v_fulfillment <> 'delivery' then
    raise exception 'An active, payment-approved delivery subscription is required.';
  end if;

  select week_start, week_end into v_week_start, v_week_end
  from public.menu_weeks
  where id = new.menu_week_id and status = 'published';
  if not found then
    raise exception 'The selected menu week is not published.';
  end if;
  if new.service_date < v_week_start or new.service_date > v_week_end then
    raise exception 'The delivery date must fall inside the selected published menu week.';
  end if;
  if extract(dow from new.service_date)::integer not in (0,1,2,3,6) then
    raise exception 'MACROS delivery is available Saturday through Wednesday only.';
  end if;

  v_deadline := ((v_week_start - case when extract(dow from v_week_start)=6 then 1 else 2 end)::timestamp + time '15:00')
    at time zone 'Asia/Bahrain';
  if not public.is_admin() and now() > v_deadline then
    raise exception 'Delivery window changes close Friday at 3 PM Bahrain time.';
  end if;

  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists validate_daily_delivery_preference on public.daily_delivery_preferences;
create trigger validate_daily_delivery_preference
before insert or update on public.daily_delivery_preferences
for each row execute function public.validate_daily_delivery_preference();
