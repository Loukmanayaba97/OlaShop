/**
 * Moteur d'essayage IA — côté SERVEUR uniquement (la clé API ne doit jamais aller dans le navigateur).
 *
 * Fournisseurs, essayés dans l'ordre :
 *  1. Cloudflare Workers AI — FLUX.2 avec photos de référence (quota gratuit quotidien).
 *     CF_ACCOUNT_ID + CF_API_TOKEN (permission « Workers AI »).
 *  2. Gemini « image » — si GEMINI_API_KEY est fournie (nécessite la facturation Google).
 *
 * Deux cas gérés :
 *  - mode "corps"  : la cliente envoie une photo en pied → on l'habille avec la pièce, en gardant
 *                    son visage, sa morphologie, sa pose et le décor.
 *  - mode "visage" : la cliente n'envoie qu'un selfie → on génère une photo en pied d'elle portant
 *                    la pièce, en conservant son visage et sa carnation.
 *
 * Le vêtement n'est JAMAIS fourni par le client : on reçoit un productId et on lit l'image du
 * catalogue. Ainsi l'endpoint ne peut pas servir de proxy gratuit vers l'API pour n'importe quelle image.
 */
import { findProduct, type Product } from '../src/data/products.js';

export type TryOnMode = 'corps' | 'visage';

export type TryOnRequest = {
  productId: string;
  mode: TryOnMode;
  /** data URL JPEG/PNG/WEBP de la photo de la cliente */
  photo: string;
};

export type TryOnEnv = {
  /** Cloudflare Workers AI (prioritaire) */
  cfAccountId?: string;
  cfToken?: string;
  /** modèles Cloudflare séparés par des virgules, essayés dans l'ordre */
  cfModels?: string;
  /** Gemini (secours) */
  apiKey?: string;
  model?: string;
  /** charge l'image produit (chemin catalogue, ex. /img/p-robe-doree.jpg) */
  loadGarment: (path: string) => Promise<{ data: string; mimeType: string }>;
};

export class TryOnError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

const MAX_PHOTO_BYTES = 6 * 1024 * 1024;
const DEFAULT_MODEL = 'gemini-3.1-flash-image'; // « Nano Banana 2 »
const DEFAULT_CF_MODELS = '@cf/black-forest-labs/flux-2-dev,@cf/black-forest-labs/flux-2-klein-4b';

function parseDataUrl(dataUrl: string) {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl ?? '');
  if (!m) throw new TryOnError(400, 'Photo invalide (JPEG, PNG ou WEBP attendu).');
  const bytes = Math.floor((m[2].length * 3) / 4);
  if (bytes > MAX_PHOTO_BYTES) throw new TryOnError(413, 'Photo trop lourde.');
  return { mimeType: m[1], data: m[2] };
}

function garmentWords(p: Product) {
  switch (p.category) {
    case 'robes':
      return { what: 'dress', how: 'Replace her current outfit with this dress.' };
    case 'hauts':
      return { what: 'outfit (all pieces shown)', how: 'Replace her current outfit with every piece of this outfit.' };
    case 'sacs':
      return { what: 'handbag', how: 'Add this bag, held in her hand or worn on her shoulder. Keep her clothes.' };
    case 'chaussures':
      return { what: 'pair of shoes', how: 'Replace only her shoes with these. Feet must be visible.' };
    case 'accessoires':
      return { what: 'accessory', how: 'Add this accessory where it is naturally worn. Keep her clothes.' };
  }
}

export function buildPrompt(p: Product, mode: TryOnMode) {
  const g = garmentWords(p);
  const garment = `the ${g.what} shown in the second image ("${p.name}": ${p.tagline})`;
  const fidelity =
    'Reproduce the garment exactly: same colour, fabric, sheen, cut, length, neckline, slit and details. ' +
    'Do not invent logos, text or extra accessories. Natural fabric folds and realistic shadows.';

  if (mode === 'corps') {
    return [
      `Virtual try-on. The first image is a photo of a customer. Dress her in ${garment}.`,
      g.how,
      'Keep exactly the same person: identical face, skin tone, hair, body shape, pose, framing and background.',
      fidelity,
      'Output one photorealistic photo with the same framing as the first image.',
    ].join(' ');
  }
  return [
    `The first image is a close-up photo of a customer's face. Create a photorealistic full-length fashion photo of this same woman wearing ${garment}.`,
    g.how,
    'Preserve her identity precisely: same face, facial features, skin tone and hairstyle. Realistic, natural body proportions.',
    fidelity,
    'Standing, facing the camera, head to toe visible, soft studio light, plain warm beige backdrop, portrait orientation.',
  ].join(' ');
}

function b64ToBytes(b64: string) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/** Cloudflare Workers AI — FLUX.2 : image 0 = cliente, image 1 = pièce du catalogue. */
async function runCloudflare(
  prompt: string,
  photo: { data: string; mimeType: string },
  garment: { data: string; mimeType: string },
  env: TryOnEnv,
): Promise<string> {
  const models = (env.cfModels || DEFAULT_CF_MODELS).split(',').map((m) => m.trim()).filter(Boolean);
  let last: unknown;
  for (const model of models) {
    const form = new FormData();
    form.append('prompt', prompt);
    form.append('input_image_0', new Blob([b64ToBytes(photo.data)], { type: photo.mimeType }), 'cliente.jpg');
    form.append('input_image_1', new Blob([b64ToBytes(garment.data)], { type: garment.mimeType }), 'piece.jpg');
    form.append('width', '768');
    form.append('height', '1024');
    try {
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${env.cfAccountId}/ai/run/${model}`,
        { method: 'POST', headers: { Authorization: `Bearer ${env.cfToken}` }, body: form },
      );
      const json: any = await res.json().catch(() => ({}));
      const img: string | undefined = json?.result?.image;
      if (res.ok && img) {
        const mime = img.startsWith('iVBOR') ? 'image/png' : img.startsWith('UklG') ? 'image/webp' : 'image/jpeg';
        return `data:${mime};base64,${img}`;
      }
      last = `${model} ${res.status} ${JSON.stringify(json?.errors ?? json).slice(0, 300)}`;
    } catch (e) {
      last = `${model} ${String(e)}`;
    }
    console.error('[tryon] Cloudflare', last);
  }
  throw new TryOnError(502, 'Le service de génération a échoué.');
}

/** Appelle le modèle et renvoie l'image générée en data URL. */
export async function runTryOn(req: TryOnRequest, env: TryOnEnv): Promise<string> {
  const hasCf = Boolean(env.cfAccountId && env.cfToken);
  if (!hasCf && !env.apiKey) throw new TryOnError(501, 'Essayage IA non configuré (CF_API_TOKEN ou GEMINI_API_KEY manquante).');
  if (req.mode !== 'corps' && req.mode !== 'visage') throw new TryOnError(400, 'Mode invalide.');
  const product = findProduct(req.productId);
  if (!product) throw new TryOnError(404, 'Pièce introuvable.');

  const photo = parseDataUrl(req.photo);
  const garment = await env.loadGarment(product.image);
  const prompt = buildPrompt(product, req.mode);

  if (hasCf) {
    try {
      return await runCloudflare(prompt, photo, garment, env);
    } catch (e) {
      if (!env.apiKey) throw e;
    }
  }
  return runGemini(prompt, photo, garment, env);
}

async function runGemini(
  prompt: string,
  photo: { data: string; mimeType: string },
  garment: { data: string; mimeType: string },
  env: TryOnEnv & { apiKey?: string },
): Promise<string> {
  const body = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: prompt },
          { inlineData: photo },
          { inlineData: garment },
        ],
      },
    ],
    generationConfig: {
      responseModalities: ['IMAGE'],
      imageConfig: { aspectRatio: '3:4' },
    },
  };

  const model = env.model || DEFAULT_MODEL;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': env.apiKey! },
      body: JSON.stringify(body),
    },
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    console.error('[tryon] Gemini', res.status, detail.slice(0, 500));
    if (res.status === 429) throw new TryOnError(429, 'Trop de demandes, réessayez dans une minute.');
    throw new TryOnError(502, 'Le service de génération a échoué.');
  }

  const json: any = await res.json();
  const parts: any[] = json?.candidates?.[0]?.content?.parts ?? [];
  const img = parts.find((p) => p.inlineData?.data || p.inline_data?.data);
  const out = img?.inlineData ?? img?.inline_data;
  if (!out) {
    // refus de sécurité ou réponse texte seule
    const reason = json?.candidates?.[0]?.finishReason ?? json?.promptFeedback?.blockReason ?? 'inconnu';
    console.error('[tryon] pas d’image, raison :', reason);
    throw new TryOnError(422, 'Impossible de générer ce look avec cette photo. Essayez une autre photo.');
  }
  return `data:${out.mimeType ?? out.mime_type ?? 'image/png'};base64,${out.data}`;
}

/** Gestionnaire HTTP générique (Request → Response), réutilisé par Vercel et par le serveur de dev. */
export async function handleTryOnRequest(request: Request, env: TryOnEnv): Promise<Response> {
  const json = (status: number, data: unknown) =>
    new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

  if (request.method !== 'POST') return json(405, { error: 'POST uniquement' });
  try {
    const payload = (await request.json()) as TryOnRequest;
    const image = await runTryOn(payload, env);
    return json(200, { image });
  } catch (e) {
    if (e instanceof TryOnError) return json(e.status, { error: e.message });
    console.error('[tryon]', e);
    return json(500, { error: 'Erreur interne.' });
  }
}
