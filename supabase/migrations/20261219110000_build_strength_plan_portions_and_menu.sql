
-- Allow the same dish to exist once per plan in a menu week.
-- This supports separate weighed portions for Normal and Build Strength.
CREATE OR REPLACE FUNCTION public.prevent_duplicate_dishes_in_menu_week()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'pg_catalog', 'public', 'pg_temp'
AS $function$
BEGIN
  IF NEW.is_available IS TRUE
     AND lower(coalesce(NEW.category,'')) IN ('lunch','dinner','meal','main','additional_meal')
     AND nullif(trim(NEW.meal_name),'') IS NOT NULL
     AND EXISTS (
       SELECT 1
       FROM public.menu_items existing
       WHERE existing.menu_week_id = NEW.menu_week_id
         AND existing.id <> NEW.id
         AND existing.is_available IS TRUE
         AND existing.diet_type = NEW.diet_type
         AND lower(coalesce(existing.category,'')) IN ('lunch','dinner','meal','main','additional_meal')
         AND lower(regexp_replace(trim(existing.meal_name), '[[:space:]]+', ' ', 'g'))
             = lower(regexp_replace(trim(NEW.meal_name), '[[:space:]]+', ' ', 'g'))
     )
  THEN
    RAISE EXCEPTION 'Duplicate dish in this menu week for this plan: %', NEW.meal_name
      USING errcode = '23505';
  END IF;
  RETURN NEW;
END;
$function$;

DROP INDEX IF EXISTS public.menu_items_unique_active_dish_per_week;
CREATE UNIQUE INDEX menu_items_unique_active_dish_per_week
ON public.menu_items (
  menu_week_id,
  diet_type,
  lower(regexp_replace(trim(meal_name), '[[:space:]]+', ' ', 'g'))
)
WHERE is_available IS TRUE
  AND lower(coalesce(category,'')) IN ('lunch','dinner','meal','main','additional_meal');

ALTER TABLE public.subscriptions DROP CONSTRAINT IF EXISTS subscriptions_package_type_check;
ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_package_type_check
  CHECK (package_type = ANY (ARRAY['normal'::text, 'vegan'::text, 'build_strength'::text]));

ALTER TABLE public.menu_items DROP CONSTRAINT IF EXISTS menu_items_diet_type_check;
ALTER TABLE public.menu_items
  ADD CONSTRAINT menu_items_diet_type_check
  CHECK (diet_type = ANY (ARRAY['normal'::text, 'vegan'::text, 'both'::text, 'build_strength'::text]));

ALTER TABLE public.menu_default_assignments DROP CONSTRAINT IF EXISTS menu_default_assignments_plan_type_check;
ALTER TABLE public.menu_default_assignments
  ADD CONSTRAINT menu_default_assignments_plan_type_check
  CHECK (plan_type = ANY (ARRAY['normal'::text, 'vegan'::text, 'both'::text, 'build_strength'::text]));

ALTER TABLE public.menu_items
  ADD COLUMN IF NOT EXISTS protein_portion_grams integer,
  ADD COLUMN IF NOT EXISTS carbohydrate_portion_grams integer,
  ADD COLUMN IF NOT EXISTS portion_weight_basis text,
  ADD COLUMN IF NOT EXISTS nutrition_verification_status text NOT NULL DEFAULT 'not_applicable';

ALTER TABLE public.menu_items DROP CONSTRAINT IF EXISTS menu_items_protein_portion_grams_check;
ALTER TABLE public.menu_items DROP CONSTRAINT IF EXISTS menu_items_carbohydrate_portion_grams_check;
ALTER TABLE public.menu_items DROP CONSTRAINT IF EXISTS menu_items_portion_weight_basis_check;
ALTER TABLE public.menu_items DROP CONSTRAINT IF EXISTS menu_items_nutrition_verification_status_check;
ALTER TABLE public.menu_items
  ADD CONSTRAINT menu_items_protein_portion_grams_check
    CHECK (protein_portion_grams IS NULL OR protein_portion_grams BETWEEN 0 AND 1000),
  ADD CONSTRAINT menu_items_carbohydrate_portion_grams_check
    CHECK (carbohydrate_portion_grams IS NULL OR carbohydrate_portion_grams BETWEEN 0 AND 1000),
  ADD CONSTRAINT menu_items_portion_weight_basis_check
    CHECK (portion_weight_basis IS NULL OR portion_weight_basis IN ('cooked_scale')),
  ADD CONSTRAINT menu_items_nutrition_verification_status_check
    CHECK (nutrition_verification_status IN ('not_applicable','awaiting_kitchen_verification','verified'));

-- Create separate Build Strength choices. Normal menu rows and their nutrition remain unchanged.
WITH source_rows AS (
  SELECT mi.*,
         CASE
           WHEN lower(trim(mi.meal_name)) IN (
             'chicken burrito bowl',
             'turkey & cheese sandwich',
             'three cheese sandwich',
             'chicken bukhari',
             'spicy tuna toastie',
             'healthy chicken twister',
             'healthy shawarma',
             'pepperoni toast'
           ) THEN 150
           ELSE 200
         END AS strength_protein_grams
  FROM public.menu_items mi
  JOIN public.menu_weeks mw ON mw.id = mi.menu_week_id
  WHERE mw.status = 'published'
    AND mw.week_start IN (DATE '2026-12-26', DATE '2027-01-02')
    AND mi.is_available = TRUE
    AND mi.diet_type IN ('normal','both')
    AND mi.category IN ('lunch','dinner','additional_meal')
    AND mi.rotation_day IS NOT NULL
    AND mi.meal_name IN (
      'Mac & Cheese with Honey BBQ Chicken',
      'Chicken Burrito Bowl',
      'Turkey & Cheese Sandwich',
      'Butter Chicken with Rice',
      'Chicken Chilli with Rice',
      'Three Cheese Sandwich',
      'Beef Bamiya with Rice',
      'Chicken Bukhari',
      'Spicy Tuna Toastie',
      'Meatballs & Rice',
      'Healthy Chicken Twister',
      'Butter Chicken Toast',
      'Chicken Rosé Pasta',
      'Healthy Shawarma',
      'Pepperoni Toast'
    )
    AND NOT EXISTS (
      SELECT 1 FROM public.menu_items existing
      WHERE existing.menu_week_id = mi.menu_week_id
        AND existing.rotation_day = mi.rotation_day
        AND existing.meal_name = mi.meal_name
        AND existing.diet_type = 'build_strength'
    )
)
INSERT INTO public.menu_items (
  menu_week_id, meal_name, description, category, ingredients, allergens,
  calories, protein, carbohydrates, fat, image_url, is_available,
  service_date, portion_size, display_order, rotation_day, is_vegan,
  diet_type, meal_id, macros_recipe_id, protein_portion_grams,
  carbohydrate_portion_grams, portion_weight_basis, nutrition_verification_status
)
SELECT
  s.menu_week_id, s.meal_name, s.description, s.category, s.ingredients, s.allergens,
  NULL, NULL, NULL, NULL, s.image_url, TRUE,
  s.service_date,
  CASE WHEN s.strength_protein_grams = 150
       THEN '150g cooked protein + 250g cooked carbohydrates'
       ELSE '200g cooked protein + 250g cooked carbohydrates' END,
  s.display_order, s.rotation_day, FALSE,
  'build_strength', s.meal_id, NULL, s.strength_protein_grams,
  250, 'cooked_scale', 'awaiting_kitchen_verification'
FROM source_rows s;

-- Keep the same two default dishes and slot order as the Normal plan,
-- but point Build Strength subscriptions to their separate portion rows.
INSERT INTO public.menu_default_assignments (
  menu_week_id, rotation_day, selection_group, slot_number, menu_item_id, plan_type
)
SELECT
  normal_defaults.menu_week_id,
  normal_defaults.rotation_day,
  normal_defaults.selection_group,
  normal_defaults.slot_number,
  strength_item.id,
  'build_strength'
FROM public.menu_default_assignments normal_defaults
JOIN public.menu_items normal_item ON normal_item.id = normal_defaults.menu_item_id
JOIN public.menu_items strength_item
  ON strength_item.menu_week_id = normal_item.menu_week_id
 AND strength_item.rotation_day = normal_item.rotation_day
 AND strength_item.meal_name = normal_item.meal_name
 AND strength_item.diet_type = 'build_strength'
WHERE normal_defaults.plan_type = 'normal'
  AND normal_defaults.selection_group = 'meal'
  AND normal_defaults.menu_week_id IN (
    SELECT id FROM public.menu_weeks
    WHERE week_start IN (DATE '2026-12-26', DATE '2027-01-02')
      AND status = 'published'
  )
ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.check_menu_default_readiness(p_menu_week_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_rotation_week integer;
  v_day integer;
  v_plan text;
  v_meal_count integer;
  v_snack_count integer;
BEGIN
  SELECT rotation_week INTO v_rotation_week
  FROM public.menu_weeks WHERE id = p_menu_week_id;
  IF NOT FOUND OR v_rotation_week IS NULL THEN RETURN FALSE; END IF;

  FOR v_day IN
    SELECT generate_series(((v_rotation_week - 1) * 5) + 1, v_rotation_week * 5)
  LOOP
    FOREACH v_plan IN ARRAY ARRAY['normal','build_strength']
    LOOP
      SELECT count(*) INTO v_meal_count
      FROM public.menu_default_assignments
      WHERE menu_week_id = p_menu_week_id
        AND rotation_day = v_day
        AND selection_group = 'meal'
        AND plan_type = v_plan;
      IF v_meal_count <> 2 THEN RETURN FALSE; END IF;
    END LOOP;
  END LOOP;

  SELECT count(*) INTO v_snack_count
  FROM public.menu_default_assignments
  WHERE menu_week_id = p_menu_week_id
    AND rotation_day IS NULL
    AND selection_group = 'snack'
    AND plan_type = 'both';
  RETURN v_snack_count = 1;
END;
$function$;

DO $verify$
DECLARE
  v_strength_rows integer;
  v_default_rows integer;
  v_days integer;
BEGIN
  SELECT count(*) INTO v_strength_rows
  FROM public.menu_items mi
  JOIN public.menu_weeks mw ON mw.id = mi.menu_week_id
  WHERE mw.week_start IN (DATE '2026-12-26', DATE '2027-01-02')
    AND mi.diet_type = 'build_strength'
    AND mi.is_available = TRUE;

  SELECT count(*) INTO v_default_rows
  FROM public.menu_default_assignments da
  JOIN public.menu_weeks mw ON mw.id = da.menu_week_id
  WHERE mw.week_start IN (DATE '2026-12-26', DATE '2027-01-02')
    AND da.plan_type = 'build_strength'
    AND da.selection_group = 'meal';

  SELECT count(DISTINCT (mw.week_start, da.rotation_day)) INTO v_days
  FROM public.menu_default_assignments da
  JOIN public.menu_weeks mw ON mw.id = da.menu_week_id
  WHERE mw.week_start IN (DATE '2026-12-26', DATE '2027-01-02')
    AND da.plan_type = 'build_strength'
    AND da.selection_group = 'meal';

  IF v_strength_rows <> 30 OR v_default_rows <> 20 OR v_days <> 10 THEN
    RAISE EXCEPTION 'Build Strength setup incomplete: rows %, defaults %, days %', v_strength_rows, v_default_rows, v_days;
  END IF;
END;
$verify$;
