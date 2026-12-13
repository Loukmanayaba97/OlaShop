/**
 * Fonction serverless Vercel : POST /api/tryon
 * Variables d'environnement (Vercel → Settings → Environment Variables) :
 *   CF_ACCOUNT_ID, CF_API_TOKEN — Cloudflare Workers AI (prioritaire, quota gratuit)
 *   GEMINI_API_KEY      (secours)      — clé Google AI Studio, SANS préfixe VITE_
 *   GEMINI_IMAGE_MODEL  (facultatif)   — par défaut gemini-3.1-flash-image (Nano Banana 2)
 */
import { handleTryOnRequest } from '../server/tryon-core.js';

export async function POST(request: Request) {
  return handleTryOnRequest(request, {
    cfAccountId: process.env.CF_ACCOUNT_ID,
    cfToken: process.env.CF_API_TOKEN,
    cfModels: process.env.CF_IMAGE_MODELS,
    apiKey: process.env.GEMINI_API_KEY,
    model: process.env.GEMINI_IMAGE_MODEL,
    loadGarment: async (path) => {
      // l'image produit est servie par le site lui-même
      const res = await fetch(new URL(path, request.url));
      if (!res.ok) throw new Error(`garment ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      return { data: buf.toString('base64'), mimeType: res.headers.get('content-type') ?? 'image/jpeg' };
    },
  });
}
