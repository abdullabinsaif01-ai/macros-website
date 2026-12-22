create table if not exists public.customer_progress_logs (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null references auth.users(id) on delete cascade,
 recorded_on date not null default (now() at time zone 'Asia/Bahrain')::date,
 weight_kg numeric(6,2),
 waist_cm numeric(6,2),
 note text,
 created_at timestamptz not null default now(),
 constraint customer_progress_logs_measurement_check check (
 (weight_kg is null or (weight_kg>0 and weight_kg<500)) and
 (waist_cm is null or (waist_cm>0 and waist_cm<300)) and
 (weight_kg is not null or waist_cm is not null or nullif(trim(coalesce(note,'')),'') is not null)
 )
);
create index if not exists customer_progress_logs_customer_date_idx on public.customer_progress_logs(customer_id,recorded_on desc);
alter table public.customer_progress_logs enable row level security;
drop policy if exists "Customers manage own progress logs" on public.customer_progress_logs;
create policy "Customers manage own progress logs" on public.customer_progress_logs for all to authenticated using ((select auth.uid())=customer_id) with check ((select auth.uid())=customer_id);
grant select,insert,update,delete on public.customer_progress_logs to authenticated;
create table if not exists public.meal_swap_requests (
 id uuid primary key default gen_random_uuid(),
 customer_id uuid not null references auth.users(id) on delete cascade,
 meal_selection_id uuid not null references public.meal_selections(id) on delete cascade,
 requested_menu_item_id uuid not null references public.menu_items(id) on delete restrict,
 reason text,
 status text not null default 'pending' check(status in ('pending','approved','declined','cancelled')),
 admin_note text,
 reviewed_by uuid references auth.users(id),
 reviewed_at timestamptz,
 created_at timestamptz not null default now()
);
create unique index if not exists meal_swap_one_pending_per_selection on public.meal_swap_requests(meal_selection_id) where status='pending';
create index if not exists meal_swap_requests_customer_created_idx on public.meal_swap_requests(customer_id,created_at desc);
alter table public.meal_swap_requests enable row level security;
drop policy if exists "Customers view own meal swap requests" on public.meal_swap_requests;
create policy "Customers view own meal swap requests" on public.meal_swap_requests for select to authenticated using ((select auth.uid())=customer_id);
drop policy if exists "Customers request eligible meal swaps" on public.meal_swap_requests;
create policy "Customers request eligible meal swaps" on public.meal_swap_requests for insert to authenticated with check (
 customer_id=(select auth.uid()) and status='pending' and reviewed_by is null and reviewed_at is null and admin_note is null
 and exists(select 1 from public.meal_selections ms join public.menu_items old_item on old_item.id=ms.menu_item_id join public.menu_items new_item on new_item.id=requested_menu_item_id join public.menu_weeks mw on mw.id=old_item.menu_week_id where ms.id=meal_selection_id and ms.customer_id=(select auth.uid()) and ms.service_date>(now() at time zone 'Asia/Bahrain')::date and new_item.is_available=true and new_item.menu_week_id=old_item.menu_week_id and new_item.id<>old_item.id and mw.status='published' and (mw.selection_deadline is null or mw.selection_deadline>now()))
);
drop policy if exists "Managers review meal swap requests" on public.meal_swap_requests;
create policy "Managers review meal swap requests" on public.meal_swap_requests for all to authenticated using (public.is_admin() or public.is_manager()) with check (public.is_admin() or public.is_manager());
grant select,insert,update on public.meal_swap_requests to authenticated;