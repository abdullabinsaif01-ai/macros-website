insert into public.daily_delivery_preferences
  (customer_id, subscription_id, menu_week_id, service_date, delivery_slot)
select distinct
  w.customer_id,
  w.subscription_id,
  w.menu_week_id,
  m.service_date,
  w.delivery_slot
from public.weekly_delivery_preferences w
join public.meal_selections m
  on m.customer_id = w.customer_id
 and m.subscription_id = w.subscription_id
 and m.service_date between
   (select mw.week_start from public.menu_weeks mw where mw.id = w.menu_week_id)
   and
   (select mw.week_end from public.menu_weeks mw where mw.id = w.menu_week_id)
where w.delivery_slot in ('morning','evening')
on conflict (customer_id, subscription_id, menu_week_id, service_date) do nothing;