import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

import { APP_NAME, DEFAULT_BASE_PATH } from './src/config';
const base = process.env.VITE_BASE_PATH || DEFAULT_BASE_PATH;

export default defineConfig({
  base,
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icon.svg'],
    manifest: {
      name: APP_NAME,
      short_name: 'MACROS Tracker',
      description: 'Your personal MACROS food diary, calories and nutrition progress.',
      theme_color: '#6B7FFF',
      background_color: '#F7F8FA',
      display: 'standalone',
      start_url: base,
      scope: base,
      icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any maskable' }]
    },
    workbox: {
      globPatterns: ['**/*.{js,css,html,svg,json,woff2}'],
      maximumFileSizeToCacheInBytes: 2_000_000
    }
  })],
  worker: { format: 'es' },
  build: { sourcemap: false, chunkSizeWarningLimit: 650 }
});