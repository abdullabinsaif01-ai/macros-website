#!/usr/bin/env bash
set -euo pipefail

# Avoid starting a second Expo server if one is already responding.
if curl --silent --fail http://127.0.0.1:8081/status >/dev/null 2>&1; then
  exit 0
fi

cd /workspaces/macros-website/ios-app
nohup npm run start -- --tunnel >/tmp/macros-expo-preview.log 2>&1 </dev/null &
