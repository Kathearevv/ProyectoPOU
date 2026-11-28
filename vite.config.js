import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/ProyectoPOU/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'favicon.ico',
        'robots.txt',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-maskable-512.png',
      ],
      manifest: {
        name: 'Kethickets — Boletos y Eventos',
        short_name: 'Kethickets',
        description:
          'Plataforma PWA de venta y gestión de boletos para conciertos, teatro y deportes con boletos QR y modo sin conexión.',
        start_url: '/ProyectoPOU/',
        scope: '/ProyectoPOU/',
        display: 'standalone',
        orientation: 'portrait-primary',
        background_color: '#1b261d',
        theme_color: '#3f5938',
        lang: 'es',
        categories: ['entertainment', 'events', 'tickets'],
        icons: [
          {
            src: '/ProyectoPOU/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/ProyectoPOU/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/ProyectoPOU/icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,jpg,jpeg,webp,svg,json}'],
        navigateFallback: '/ProyectoPOU/index.html',
        navigateFallbackDenylist: [/^\/ProyectoPOU\/api\//],
        cleanupOutdatedCaches: true,
        runtimeCaching: [
          {
            urlPattern: ({ url, request }) =>
              request.destination === 'document' ||
              url.pathname.endsWith('.json') ||
              url.pathname.includes('/api/'),
            handler: 'NetworkFirst',
            options: {
              cacheName: 'kethickets-api-cache',
              networkTimeoutSeconds: 4,
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 7,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'kethickets-images-cache',
              expiration: {
                maxEntries: 120,
                maxAgeSeconds: 60 * 60 * 24 * 30,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
      },
    }),
  ],
});