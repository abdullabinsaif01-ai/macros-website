-- Replace the two editable main-meal selections for a service day atomically.
-- This preserves the prior selections if validation or insertion fails.

CREATE OR REPLACE FUNCTION public.save_meal_selections_for_day(
    p_subscription_id uuid,
    p_service_date date,
    p_menu_item_ids uuid[]
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog', 'public', 'pg_temp'
AS $function$
DECLARE
    v_customer_id uuid := auth.uid();
    v_menu_week_start date;
    v_distinct_count integer;
BEGIN
    IF v_customer_id IS NULL THEN
        RAISE EXCEPTION 'You must be signed in to save meal selections.';
    END IF;
    IF p_subscription_id IS NULL OR p_service_date IS NULL OR p_menu_item_ids IS NULL
       OR cardinality(p_menu_item_ids) <> 2 THEN
        RAISE EXCEPTION 'Choose exactly two meals for this day.';
    END IF;

    SELECT count(DISTINCT requested.menu_item_id)
    INTO v_distinct_count
    FROM unnest(p_menu_item_ids) AS requested(menu_item_id);
    IF v_distinct_count <> 2 THEN
        RAISE EXCEPTION 'Choose two different meals.';
    END IF;

    SELECT mw.week_start
    INTO v_menu_week_start
    FROM public.subscriptions s
    JOIN public.menu_weeks mw
      ON p_service_date BETWEEN mw.week_start AND mw.week_end
     AND mw.status = 'published'
    WHERE s.id = p_subscription_id
      AND s.customer_id = v_customer_id
      AND s.status = 'active'
      AND s.payment_status = 'approved'
      AND p_service_date BETWEEN s.start_date AND s.end_date
    ORDER BY mw.week_start
    LIMIT 1;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'An active paid subscription and a published service week are required.';
    END IF;

    PERFORM pg_advisory_xact_lock(
        hashtextextended(v_customer_id::text || ':' || p_subscription_id::text || ':' || v_menu_week_start::text || ':weekly', 0)
    );

    IF EXISTS (
        SELECT 1
        FROM public.meal_selections
        WHERE customer_id = v_customer_id
          AND subscription_id = p_subscription_id
          AND service_date = p_service_date
          AND category = 'meal'
          AND COALESCE(is_auto_assigned, FALSE)
    ) THEN
        RAISE EXCEPTION 'These meals were automatically assigned. Contact MACROS for changes.';
    END IF;

    DELETE FROM public.meal_selections
    WHERE customer_id = v_customer_id
      AND subscription_id = p_subscription_id
      AND service_date = p_service_date
      AND category = 'meal'
      AND NOT COALESCE(is_auto_assigned, FALSE);

    INSERT INTO public.meal_selections (
        customer_id, subscription_id, menu_item_id, service_date, category, is_auto_assigned
    )
    SELECT v_customer_id, p_subscription_id, requested.menu_item_id, p_service_date, 'meal', FALSE
    FROM unnest(p_menu_item_ids) AS requested(menu_item_id);
END;
$function$;

REVOKE ALL ON FUNCTION public.save_meal_selections_for_day(uuid, date, uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_meal_selections_for_day(uuid, date, uuid[]) TO authenticated;
