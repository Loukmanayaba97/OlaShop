/**
 * Fonction Netlify : POST /api/tryon
 * Variables (Netlify → Site configuration → Environment variables), jamais avec le préfixe VITE_ :
 *   CF_ACCOUNT_ID, CF_API_TOKEN  — Cloudflare Workers AI (prioritaire, quota gratuit quotidien)
 *   CF_IMAGE_MODELS              — facultatif, modèles séparés par des virgules
 *   GEMINI_API_KEY               — facultatif, secours (facturation Google requise)
 */
import { handleTryOnRequest } from '../../server/tryon-core.js';

export default async (request: Request) => {
  const env = (k: string) => process.env[k];
  return handleTryOnRequest(request, {
    cfAccountId: env('CF_ACCOUNT_ID'),
    cfToken: env('CF_API_TOKEN'),
    cfModels: env('CF_IMAGE_MODELS'),
    apiKey: env('GEMINI_API_KEY'),
    model: env('GEMINI_IMAGE_MODEL'),
    loadGarment: async (path) => {
      // l'image produit est servie par le site lui-même
      const res = await fetch(new URL(path, request.url));
      if (!res.ok) throw new Error(`garment ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      return { data: buf.toString('base64'), mimeType: res.headers.get('content-type') ?? 'image/jpeg' };
    },
  });
};

export const config = { path: '/api/tryon' };
