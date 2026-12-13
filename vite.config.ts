import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { readFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { handleTryOnRequest } from './server/tryon-core.js';

/** En développement, sert POST /api/tryon avec le même code que la fonction Vercel. */
/** En local : lit les clés serveur du fichier « API env » (jamais envoyé au navigateur ni commité). */
function readLocalSecrets(): Record<string, string> {
  const out: Record<string, string> = {};
  if (!existsSync('API env')) return out;
  for (const line of readFileSync('API env', 'utf8').split(/\r?\n/)) {
    const m = /^\s*(CF_ACCOUNT_ID|CF_API_TOKEN|CF_IMAGE_MODELS|GEMINI_API_KEY|GEMINI_IMAGE_MODEL)\s*=\s*"?([^"\s]+)/.exec(line);
    if (m) out[m[1]] = m[2]; // la dernière ligne l'emporte
  }
  return out;
}

function devTryOnApi(env: Record<string, string>): Plugin {
  return {
    name: 'olashop-dev-tryon',
    configureServer(server) {
      server.middlewares.use('/api/tryon', async (req, res) => {
        const chunks: Buffer[] = [];
        for await (const c of req) chunks.push(c as Buffer);
        const request = new Request('http://localhost/api/tryon', {
          method: req.method,
          headers: { 'Content-Type': 'application/json' },
          body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
        });
        const response = await handleTryOnRequest(request, {
          cfAccountId: env.CF_ACCOUNT_ID || process.env.CF_ACCOUNT_ID,
          cfToken: env.CF_API_TOKEN || process.env.CF_API_TOKEN,
          cfModels: env.CF_IMAGE_MODELS || process.env.CF_IMAGE_MODELS,
          apiKey: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY,
          model: env.GEMINI_IMAGE_MODEL || process.env.GEMINI_IMAGE_MODEL,
          loadGarment: async (p) => {
            const file = path.join(process.cwd(), 'public', path.normalize(p).replace(/^([/\\])+/, ''));
            const ext = path.extname(file).toLowerCase();
            return {
              data: (await readFile(file)).toString('base64'),
              mimeType: ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg',
            };
          },
        });
        res.statusCode = response.status;
        res.setHeader('Content-Type', 'application/json');
        res.end(await response.text());
      });
    },
  };
}

function chunkFor(id: string) {
  if (id.includes('node_modules')) {
    if (id.includes('framer-motion')) return 'motion';
    if (id.includes('lucide-react')) return 'icons';
    return 'vendor';
  }
}

export default defineConfig(({ mode }) => ({
  build: {
    rollupOptions: {
      output: {
        manualChunks: process.env.NOCHUNK ? undefined : chunkFor,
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
    devTryOnApi({ ...readLocalSecrets(), ...loadEnv(mode, process.cwd(), '') }),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icons/*.png', 'img/*.jpg'],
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
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,woff2}', 'icons/*.png', 'img/*.jpg'],
        navigateFallbackDenylist: [/^\/api/],
      },
    }),
  ],
}));
