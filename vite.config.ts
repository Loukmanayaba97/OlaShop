import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: process.env.NOCHUNK
          ? undefined
          : (id: string) => {
              if (id.includes('node_modules')) {
                if (id.includes('framer-motion')) return 'motion';
                if (id.includes('lucide-react')) return 'icons';
                return 'vendor';
              }
            },
      },
    },
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    strictPort: true,
    allowedHosts: true,
  },
  preview: {
    host: '0.0.0.0',
    port: 5173,
    allowedHosts: true,
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['logo.png', 'img/*.jpg'],
      manifest: {
        name: 'OlaShop — Boutique premium',
        short_name: 'OlaShop',
        description:
          'Vêtements, sacs, chaussures et accessoires. Essayage virtuel par IA et livraison à Cotonou.',
        lang: 'fr',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0A0708',
        theme_color: '#0A0708',
        icons: [
          { src: '/logo.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/logo.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,png,jpg,svg,woff2}'],
        navigateFallbackDenylist: [/^\/api/],
      },
    }),
  ],
});
