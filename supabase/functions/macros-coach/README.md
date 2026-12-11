# MACROS Coach Edge Function

This function is deployed to Supabase project `bzgrctwyhionpxahckie`.

## Required secret

In Supabase Dashboard → Project Settings → Edge Functions → Secrets, add:

- `OPENAI_API_KEY`: an OpenAI API key for server-side Responses API calls.

Optional:
- `OPENAI_MODEL`: defaults to `gpt-6.2-astra`.

Never put the OpenAI key in the website, GitHub Pages, or a browser environment variable. The function verifies the signed-in Supabase user and checks for an active, payment-approved subscription or an admin/manager role before calling the model. Responses API requests use `store: false`.

The deployed function has gateway JWT verification disabled because the website uses a Supabase publishable key; the function validates the user's actual access token with Supabase Auth itself.
