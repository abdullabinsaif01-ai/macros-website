# MACROS iOS app

Native iPhone customer app for MACROS Bahrain. The admin dashboard remains on the existing website.

## What's included in this first build

- Native iOS app shell using Expo SDK 58 / React Native 0.88.
- Existing Supabase project connection using the public publishable key (never use a service-role key in the app).
- Guest menu browsing, showing up to four meals per category.
- Email/password sign-in and customer registration using the existing `handle_new_user` profile trigger.
- Customer profile, subscription summary and upcoming meal selections.
- Nutrition history based on meals customers marked as eaten.
- Existing hosted checkout opened securely in the system browser for now.
- No order tracking feature and no admin controls in the customer app.

## Configure

1. Install Node.js 22.13 or newer and npm.
2. Copy `.env.example` to `.env`.
3. Keep the existing Supabase project URL and publishable key in `.env`. The publishable key is designed for client apps; never put a Supabase secret/service-role key here.
4. In this folder, run:

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go on an iPhone, or run the iOS simulator on a Mac.

## Build for iOS

You need an Expo account and an Apple Developer Program membership to distribute through the App Store.

```bash
npx eas-cli login
npx eas-cli init
npx eas-cli build --platform ios --profile production
```

After the first EAS initialization, copy the generated EAS project ID into `app.json` under `expo.extra.eas.projectId`. Configure the two `EXPO_PUBLIC_SUPABASE_*` environment variables in EAS for production builds too.

Then submit the resulting iOS build:

```bash
npx eas-cli submit --platform ios --profile production
```

Apple review, app screenshots, privacy disclosures, support URL and App Store metadata must be completed before public release.

## Important implementation notes

- Supabase Row Level Security remains the authority for customer data access.
- The app uses the same customer-facing database and existing auth/profile trigger as the website.
- Subscription purchase currently opens the existing website checkout. A fully native checkout and receipt-upload flow is a later milestone.
- The admin dashboard is deliberately not included in this customer app.
- This repository folder is separate from the GitHub Pages website root, so it does not change the live website.
