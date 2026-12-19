-- Keep customer meal selections aligned with their plan and prevent repeat dishes in a service week.
-- Repair the default meal assignments for the next two published Normal-plan rotations.

CREATE OR REPLACE FUNCTION public.validate_vegan_selection()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
    v_package_type text;
    v_diet_type text;
BEGIN
    SELECT package_type INTO v_package_type
    FROM public.subscriptions
    WHERE id = NEW.subscription_id AND customer_id = NEW.customer_id;

    SELECT diet_type INTO v_diet_type
    FROM public.menu_items
    WHERE id = NEW.menu_item_id AND is_available = TRUE;

    IF v_package_type = 'vegan' AND COALESCE(v_diet_type, '') NOT IN ('vegan', 'both') THEN
        RAISE EXCEPTION 'This item is not available for the Vegan package.';
    END IF;
    IF v_package_type = 'normal' AND COALESCE(v_diet_type, '') NOT IN ('normal', 'both') THEN
        RAISE EXCEPTION 'This item is not available for the Normal package.';
    END IF;
    IF v_package_type = 'build_strength' AND COALESCE(v_diet_type, '') NOT IN ('build_strength', 'both') THEN
        RAISE EXCEPTION 'This item is not available for the Build Strength package.';
    END IF;
    RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.validate_meal_selection()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
    item_category text;
    item_rotation_day integer;
    item_name text;
    menu_status text;
    menu_deadline timestamptz;
    menu_reopened boolean;
    menu_week_start date;
    menu_week_end date;
    menu_rotation_week integer;
    expected_rotation_day integer;
    subscription_status text;
    subscription_payment_status text;
    subscription_start date;
    subscription_end date;
    selection_group text;
    existing_count integer;
    selection_limit integer;
BEGIN
    IF NEW.customer_id IS NULL OR NEW.service_date IS NULL OR NEW.subscription_id IS NULL THEN
        RAISE EXCEPTION 'Customer, subscription and service date are required.';
    END IF;

    SELECT mi.category, mi.rotation_day, mi.meal_name, mw.status, mw.selection_deadline,
           mw.selections_reopened, mw.week_start, mw.week_end, mw.rotation_week
    INTO item_category, item_rotation_day, item_name, menu_status, menu_deadline,
         menu_reopened, menu_week_start, menu_week_end, menu_rotation_week
    FROM public.menu_items mi
    JOIN public.menu_weeks mw ON mw.id = mi.menu_week_id
    WHERE mi.id = NEW.menu_item_id AND mi.is_available = TRUE;

    IF NOT FOUND THEN RAISE EXCEPTION 'Menu item is unavailable.'; END IF;
    IF menu_week_start IS NULL OR menu_week_end IS NULL OR menu_rotation_week IS NULL THEN
        RAISE EXCEPTION 'Menu week dates and rotation must be configured.';
    END IF;
    IF EXTRACT(DOW FROM menu_week_start) NOT IN (0,6) THEN
        RAISE EXCEPTION 'Menu week must start on Saturday or Sunday during the schedule transition.';
    END IF;
    IF NEW.service_date NOT BETWEEN menu_week_start AND menu_week_end THEN
        RAISE EXCEPTION 'This meal does not belong to the selected service week.';
    END IF;
    IF item_category <> 'snack' THEN
        expected_rotation_day := ((menu_rotation_week - 1) * 5) + (NEW.service_date - menu_week_start) + 1;
        IF item_rotation_day IS DISTINCT FROM expected_rotation_day THEN
            RAISE EXCEPTION 'This meal is not available for the selected rotation day.';
        END IF;
    END IF;

    SELECT status, payment_status, start_date, end_date
    INTO subscription_status, subscription_payment_status, subscription_start, subscription_end
    FROM public.subscriptions
    WHERE id = NEW.subscription_id AND customer_id = NEW.customer_id;
    IF NOT FOUND THEN RAISE EXCEPTION 'Subscription not found for this customer.'; END IF;
    IF subscription_status <> 'active' OR subscription_payment_status <> 'approved' THEN
        RAISE EXCEPTION 'An active, paid subscription is required.';
    END IF;
    IF subscription_start IS NULL OR subscription_end IS NULL
       OR NEW.service_date < subscription_start OR NEW.service_date > subscription_end THEN
        RAISE EXCEPTION 'Service date is outside the subscription period.';
    END IF;
    IF EXTRACT(DOW FROM NEW.service_date) NOT IN (0,1,2,3,6) THEN
        RAISE EXCEPTION 'MACROS deliveries run Saturday through Wednesday only.';
    END IF;
    IF NOT public.is_admin()
       AND NOT (COALESCE(NEW.is_auto_assigned, FALSE) AND auth.uid() IS NULL) THEN
        IF menu_status <> 'published' THEN RAISE EXCEPTION 'This menu is not published.'; END IF;
        IF NOT COALESCE(menu_reopened, FALSE)
           AND (menu_deadline IS NULL OR now() > menu_deadline) THEN
            RAISE EXCEPTION 'The meal selection deadline has passed.';
        END IF;
    END IF;

    IF item_category = 'snack' THEN
        selection_group := 'snack';
        selection_limit := 1;
    ELSE
        selection_group := 'meal';
        selection_limit := 2;
    END IF;
    NEW.category := selection_group;

    IF selection_group = 'meal' THEN
        PERFORM pg_advisory_xact_lock(
            hashtextextended(NEW.customer_id::text || ':' || NEW.subscription_id::text || ':' || menu_week_start::text || ':weekly', 0)
        );
        IF EXISTS (
            SELECT 1
            FROM public.meal_selections existing
            JOIN public.menu_items existing_item ON existing_item.id = existing.menu_item_id
            WHERE existing.customer_id = NEW.customer_id
              AND existing.subscription_id = NEW.subscription_id
              AND existing.category = 'meal'
              AND lower(trim(existing_item.meal_name)) = lower(trim(item_name))
              AND existing.service_date BETWEEN menu_week_start AND menu_week_end
              AND existing.id IS DISTINCT FROM NEW.id
        ) THEN
            RAISE EXCEPTION 'This dish has already been selected during this week. Choose a different dish.';
        END IF;
    END IF;

    PERFORM pg_advisory_xact_lock(hashtextextended(NEW.customer_id::text || ':' || NEW.service_date::text, 0));
    SELECT COUNT(*) INTO existing_count
    FROM public.meal_selections
    WHERE customer_id = NEW.customer_id
      AND service_date = NEW.service_date
      AND category = selection_group
      AND id IS DISTINCT FROM NEW.id;
    IF existing_count >= selection_limit THEN
        RAISE EXCEPTION 'Selection limit reached for this day.';
    END IF;
    RETURN NEW;
END;
$function$;

DELETE FROM public.menu_default_assignments da
USING public.menu_weeks mw
WHERE da.menu_week_id = mw.id
  AND mw.status = 'published'
  AND mw.week_start IN (DATE '2026-12-26', DATE '2027-01-02')
  AND da.plan_type = 'normal'
  AND da.selection_group = 'meal';

WITH desired(week_start,rotation_day,slot_number,meal_name) AS (
  VALUES
    (DATE '2026-12-26',11,1,'Chicken Burrito Bowl'),
    (DATE '2026-12-26',11,2,'Turkey & Cheese Sandwich'),
    (DATE '2026-12-26',12,1,'Butter Chicken with Rice'),
    (DATE '2026-12-26',12,2,'Three Cheese Sandwich'),
    (DATE '2026-12-26',13,1,'Beef Bamiya with Rice'),
    (DATE '2026-12-26',13,2,'Spicy Tuna Toastie'),
    (DATE '2026-12-26',14,1,'Meatballs & Rice'),
    (DATE '2026-12-26',14,2,'Butter Chicken Toast'),
    (DATE '2026-12-26',15,1,'Healthy Shawarma'),
    (DATE '2026-12-26',15,2,'Pepperoni Toast'),
    (DATE '2027-01-02',16,1,'Chicken Chilli with Rice'),
    (DATE '2027-01-02',16,2,'Three Cheese Sandwich'),
    (DATE '2027-01-02',17,1,'Beef Bamiya with Rice'),
    (DATE '2027-01-02',17,2,'Spicy Tuna Toastie'),
    (DATE '2027-01-02',18,1,'Healthy Chicken Twister'),
    (DATE '2027-01-02',18,2,'Butter Chicken Toast'),
    (DATE '2027-01-02',19,1,'Chicken Rosé Pasta'),
    (DATE '2027-01-02',19,2,'Pepperoni Toast'),
    (DATE '2027-01-02',20,1,'Chicken Burrito Bowl'),
    (DATE '2027-01-02',20,2,'Turkey & Cheese Sandwich')
),
inserted AS (
  INSERT INTO public.menu_default_assignments
    (menu_week_id,rotation_day,selection_group,slot_number,menu_item_id,plan_type)
  SELECT mw.id,d.rotation_day,'meal',d.slot_number,mi.id,'normal'
  FROM desired d
  JOIN public.menu_weeks mw ON mw.week_start=d.week_start AND mw.status='published'
  JOIN public.menu_items mi ON mi.menu_week_id=mw.id
    AND mi.rotation_day=d.rotation_day
    AND lower(trim(mi.meal_name))=lower(trim(d.meal_name))
    AND mi.is_available=TRUE
    AND mi.diet_type IN ('normal','both')
    AND mi.category<>'snack'
  RETURNING id
)
SELECT count(*) AS inserted_default_rows FROM inserted;

DO $check$
BEGIN
  IF (
    SELECT count(*)
    FROM public.menu_default_assignments da
    JOIN public.menu_weeks mw ON mw.id=da.menu_week_id
    WHERE mw.week_start IN (DATE '2026-12-26', DATE '2027-01-02')
      AND da.plan_type='normal' AND da.selection_group='meal'
  ) <> 20 THEN
    RAISE EXCEPTION 'Expected 20 valid normal-plan default meal assignments across the two future rotations.';
  END IF;
END;
$check$;
