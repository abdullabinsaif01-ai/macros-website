-- Give authenticated administrators the table privileges required by the admin recipe tools.
-- Existing RLS policies continue to restrict these three tables to is_admin().
GRANT SELECT, INSERT, UPDATE, DELETE
ON TABLE public.macros_recipes, public.macros_recipe_ingredients, public.menu_default_assignments
TO authenticated;

-- Prevent customers from changing their own account activation/deactivation state.
CREATE OR REPLACE FUNCTION public.guard_customer_account_status()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'pg_catalog', 'public', 'pg_temp'
AS $function$
BEGIN
  IF auth.uid() IS NOT NULL
     AND auth.uid() = OLD.id
     AND NOT public.is_admin() THEN
    IF NEW.account_status IS DISTINCT FROM OLD.account_status
       OR NEW.deactivated_at IS DISTINCT FROM OLD.deactivated_at THEN
      RAISE EXCEPTION 'Only MACROS administrators can change account status.';
    END IF;
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS guard_customer_account_status ON public.profiles;
CREATE TRIGGER guard_customer_account_status
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.guard_customer_account_status();
