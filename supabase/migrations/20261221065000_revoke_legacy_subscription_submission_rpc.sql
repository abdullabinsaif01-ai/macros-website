-- Disable the obsolete subscription RPC with outdated pricing and plan rules.
-- The website and iOS app both use submit_initial_subscription_with_promo().
REVOKE EXECUTE
ON FUNCTION public.submit_initial_subscription(text, text, text, uuid, text, text, text, text)
FROM authenticated, anon, PUBLIC;
