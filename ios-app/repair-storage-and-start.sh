#!/usr/bin/env bash
set -euo pipefail

ROOT="/workspaces/macros-website/ios-app"
cd "$ROOT"

echo "== MACROS iOS storage repair =="
echo "Checking the pinned AsyncStorage compatibility version..."

node -e "const p=require('./package.json'); if(p.dependencies['@react-native-async-storage/async-storage']!=='2.2.0') { console.error('Expected AsyncStorage 2.2.0 in package.json'); process.exit(1); }"

echo "Removing stale installed dependencies and lockfile..."
rm -rf node_modules package-lock.json

echo "Installing the Expo-compatible dependency set..."
npm install --no-audit --no-fund

echo "Verifying installed package version..."
node -e "const p=require('./node_modules/@react-native-async-storage/async-storage/package.json'); console.log('Installed AsyncStorage:',p.version); if(p.version!=='2.2.0') process.exit(1);"

echo "Checking Expo dependency compatibility..."
npx expo install --check

echo "Starting MACROS iOS preview with a cleared Metro cache..."
npx expo start --tunnel --clear
