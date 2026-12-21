-- Prevent the scheduled default-meal job from retrying past service dates.
-- Skip stale or unavailable curated defaults and use an available meal from the same rotation day.
-- Preserve existing customer selections; this routine only fills missing selections.

GRANT SELECT, INSERT, UPDATE
ON TABLE public.weekly_delivery_preferences
TO authenticated;

CREATE OR REPLACE FUNCTION public.assign_default_meals_after_deadline()
RETURNS integer
LANGUAGE plpgsql
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_week record;
  v_subscription record;
  v_service_date date;
  v_rotation_day integer;
  v_meal_count integer;
  v_snack_count integer;
  v_slot integer;
  v_candidate_menu_item_id uuid;
  v_preferred_category text;
  v_assigned integer := 0;
BEGIN
  FOR v_week IN
    SELECT *
    FROM public.menu_weeks
    WHERE status = 'published'
      AND selection_deadline <= now()
      AND COALESCE(selections_reopened, FALSE) = FALSE
      AND week_start IS NOT NULL
      AND week_end IS NOT NULL
      AND rotation_week IS NOT NULL
  LOOP
    FOR v_subscription IN
      SELECT *
      FROM public.subscriptions
      WHERE status = 'active'
        AND payment_status = 'approved'
        AND start_date <= v_week.week_end
        AND end_date >= v_week.week_start
    LOOP
      FOR v_service_date IN
        SELECT d::date
        FROM generate_series(v_week.week_start::timestamp, v_week.week_end::timestamp, interval '1 day') AS d
        WHERE EXTRACT(DOW FROM d) IN (0, 1, 2, 3, 6)
          AND d::date BETWEEN v_subscription.start_date AND v_subscription.end_date
          AND d::date >= (now() AT TIME ZONE 'Asia/Bahrain')::date
      LOOP
        v_rotation_day := ((v_week.rotation_week - 1) * 5) + (v_service_date - v_week.week_start) + 1;

        SELECT count(*) INTO v_meal_count
        FROM public.meal_selections
        WHERE customer_id = v_subscription.customer_id
          AND subscription_id = v_subscription.id
          AND service_date = v_service_date
          AND category = 'meal';

        FOR v_slot IN 1..2 LOOP
          EXIT WHEN v_meal_count >= 2;
          v_candidate_menu_item_id := NULL;
          v_preferred_category := NULL;

          SELECT mi.category INTO v_preferred_category
          FROM public.menu_default_assignments mda
          LEFT JOIN public.menu_items mi ON mi.id = mda.menu_item_id
          WHERE mda.menu_week_id = v_week.id
            AND mda.rotation_day = v_rotation_day
            AND mda.selection_group = 'meal'
            AND mda.plan_type = v_subscription.package_type
            AND mda.slot_number = v_slot
          LIMIT 1;

          SELECT mi.id INTO v_candidate_menu_item_id
          FROM public.menu_default_assignments mda
          JOIN public.menu_items mi ON mi.id = mda.menu_item_id
          WHERE mda.menu_week_id = v_week.id
            AND mda.rotation_day = v_rotation_day
            AND mda.selection_group = 'meal'
            AND mda.plan_type = v_subscription.package_type
            AND mda.slot_number = v_slot
            AND mi.menu_week_id = v_week.id
            AND mi.rotation_day = v_rotation_day
            AND mi.is_available = TRUE
            AND mi.category IN ('lunch', 'dinner', 'additional_meal')
            AND NOT EXISTS (
              SELECT 1 FROM public.meal_selections existing
              WHERE existing.customer_id = v_subscription.customer_id
                AND existing.subscription_id = v_subscription.id
                AND existing.service_date = v_service_date
                AND existing.menu_item_id = mi.id
            )
            AND NOT EXISTS (
              SELECT 1
              FROM public.meal_selections existing
              JOIN public.menu_items existing_item ON existing_item.id = existing.menu_item_id
              WHERE existing.customer_id = v_subscription.customer_id
                AND existing.subscription_id = v_subscription.id
                AND existing.category = 'meal'
                AND existing.service_date BETWEEN v_week.week_start AND v_week.week_end
                AND lower(trim(existing_item.meal_name)) = lower(trim(mi.meal_name))
            )
          LIMIT 1;

          IF v_candidate_menu_item_id IS NULL THEN
            SELECT mi.id INTO v_candidate_menu_item_id
            FROM public.menu_items mi
            WHERE mi.menu_week_id = v_week.id
              AND mi.rotation_day = v_rotation_day
              AND mi.is_available = TRUE
              AND mi.category IN ('lunch', 'dinner', 'additional_meal')
              AND (
                v_preferred_category IS NULL
                OR mi.category = v_preferred_category
                OR NOT EXISTS (
                  SELECT 1 FROM public.menu_items preferred
                  WHERE preferred.menu_week_id = v_week.id
                    AND preferred.rotation_day = v_rotation_day
                    AND preferred.is_available = TRUE
                    AND preferred.category = v_preferred_category
                )
              )
              AND NOT EXISTS (
                SELECT 1 FROM public.meal_selections existing
                WHERE existing.customer_id = v_subscription.customer_id
                  AND existing.subscription_id = v_subscription.id
                  AND existing.service_date = v_service_date
                  AND existing.menu_item_id = mi.id
              )
              AND NOT EXISTS (
                SELECT 1
                FROM public.meal_selections existing
                JOIN public.menu_items existing_item ON existing_item.id = existing.menu_item_id
                WHERE existing.customer_id = v_subscription.customer_id
                  AND existing.subscription_id = v_subscription.id
                  AND existing.category = 'meal'
                  AND existing.service_date BETWEEN v_week.week_start AND v_week.week_end
                  AND lower(trim(existing_item.meal_name)) = lower(trim(mi.meal_name))
              )
            ORDER BY mi.display_order, mi.meal_name
            LIMIT 1;
          END IF;

          IF v_candidate_menu_item_id IS NOT NULL THEN
            INSERT INTO public.meal_selections
              (customer_id, subscription_id, menu_item_id, service_date, category, is_auto_assigned, auto_assigned_at)
            VALUES
              (v_subscription.customer_id, v_subscription.id, v_candidate_menu_item_id, v_service_date, 'meal', TRUE, now())
            ON CONFLICT DO NOTHING;

            IF FOUND THEN
              v_meal_count := v_meal_count + 1;
              v_assigned := v_assigned + 1;
            END IF;
          END IF;
        END LOOP;

        SELECT count(*) INTO v_snack_count
        FROM public.meal_selections
        WHERE customer_id = v_subscription.customer_id
          AND subscription_id = v_subscription.id
          AND service_date = v_service_date
          AND category = 'snack';

        FOR v_candidate_menu_item_id IN
          SELECT mi.id
          FROM public.menu_items mi
          WHERE mi.menu_week_id = v_week.id
            AND mi.category = 'snack'
            AND mi.is_available = TRUE
            AND NOT EXISTS (
              SELECT 1 FROM public.meal_selections existing
              WHERE existing.customer_id = v_subscription.customer_id
                AND existing.subscription_id = v_subscription.id
                AND existing.service_date = v_service_date
                AND existing.menu_item_id = mi.id
            )
          ORDER BY mi.display_order, mi.meal_name
          LIMIT GREATEST(0, 1 - v_snack_count)
        LOOP
          INSERT INTO public.meal_selections
            (customer_id, subscription_id, menu_item_id, service_date, category, is_auto_assigned, auto_assigned_at)
          VALUES
            (v_subscription.customer_id, v_subscription.id, v_candidate_menu_item_id, v_service_date, 'snack', TRUE, now())
          ON CONFLICT DO NOTHING;

          IF FOUND THEN
            v_snack_count := v_snack_count + 1;
            v_assigned := v_assigned + 1;
          END IF;
        END LOOP;
      END LOOP;
    END LOOP;
  END LOOP;

  RETURN v_assigned;
END;
$function$;
