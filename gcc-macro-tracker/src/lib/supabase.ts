import { createClient } from '@supabase/supabase-js';

// Must match the Supabase project and publishable key used by the MACROS account page.
// Same-origin storage lets the embedded tracker reuse the signed-in MACROS session.
export const supabase = createClient(
  'https://bzgrctwyhionpxahckie.supabase.co',
  'sb_publishable_U_zmYGawbdhdDDoGlP4wHw_v7w620mz',
  { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
);
