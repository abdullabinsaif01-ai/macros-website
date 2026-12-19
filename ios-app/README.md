# MACROS iOS customer app

Native, mobile-first customer app for MACROS Bahrain. The website and admin frontend code remain unchanged; the shared Supabase meal-selection rules and defaults are updated to enforce the same customer rules.

## Included

- Expo SDK 58 / React Native 0.88 iOS app shell.
- Guest Explore menu with vegan items excluded.
- Customer registration and email/password sign-in using the existing Supabase project.
- Customer profile, subscription summary, upcoming meals and nutrition history.
- Native monthly bank-transfer checkout with receipt image upload and admin approval.
- Weight Loss plan at 75 BD/month. The displayed transfer amount follows the account's approved price adjustment when applicable.
- Build Strength plan definition at 99 BD/month. Checkout is intentionally unavailable until the dedicated Build Strength meals, macros and default assignments are published.
- Meal selection for approved active subscriptions: Saturday–Wednesday, two main meals chosen from three daily choices, with no breakfast or customer-selected snack.
- Snacks remain system-assigned. Customers cannot change automatic assignments.
- Duplicate dish names are blocked within the same service week in both the app and database.
- MACROS Tracker and MACROS Coach open inside the app, with an option to open the same screen in the external browser.
- The tracker and coach use the existing web workspace and Supabase account. Coach access remains subject to its existing entitlement checks.

## Configure locally

1. Install Node.js 22.13 or newer.
2. Copy `.env.example` to `.env`.
3. Keep the Supabase URL and public publishable key in `.env`. Never use a Supabase secret or service-role key in the app.
4. In this folder, run:

```bash
npm install
npm run typecheck
npx expo export --platform ios
npx expo start
```

Scan the QR code with Expo Go on an iPhone. A native development build is required for final device testing and release validation.

## EAS iOS builds

The `eas.json` file contains development, preview and production profiles. An Expo account and Apple Developer Program membership are required.

```bash
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform ios --profile preview
npx eas-cli build --platform ios --profile production
```

After EAS initialization, add the generated project ID under `expo.extra.eas.projectId` in `app.json`. Configure `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as EAS environment variables for the relevant build environments.

Submit after device testing:

```bash
npx eas-cli submit --platform ios --profile production
```

## Release blockers / manual checks

- Build Strength has no published plan-specific menu items or default meal assignments in the next rotations. Do not enable checkout until the plan's portions/macros are correct and each service day has three choices and two valid defaults.
- The latest code must pass both the TypeScript check and iOS bundle export in GitHub Actions.
- A real authenticated customer meal save has not yet been exercised on a physical iPhone.
- Install a preview build on a physical iPhone and test registration, sign-in, receipt upload, admin approval, meal selection, duplicate prevention, automatic snacks, tracker/coach login, browser handoff and sign-out.
- Add the final 1024×1024 app icon, App Store screenshots, privacy policy URL, support URL, privacy disclosures and store metadata.
- Enable Supabase Auth leaked-password protection in the Supabase Dashboard before public launch.

## Security and separation

- Supabase Row Level Security remains the authority for customer data access.
- The app uses the public publishable key only; no service-role key is bundled.
- Customer meal choices are loaded through the subscription-validated database function.
- The database validates plan eligibility, selection limits, service dates, menu deadlines and no-repeat dish rules.
- Website and admin frontend source files are not changed by this app branch; the shared Supabase migration updates meal-selection validation and upcoming defaults.
- This work is in draft PR #1 and has not been merged or deployed as a public iOS app.
