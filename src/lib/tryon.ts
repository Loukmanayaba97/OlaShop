import { findProduct, type Product } from '../data/products';
import { FEATURES } from './config';
import { canUseHf, generateHfTryOn } from './vton';
import { anchorToZone, detectBody, type BodyAnchors } from './vision';

export type TryOnSettings = {
  scale: number; // 0.5 → 1.8
  x: number; // -0.5 → 0.5 (fraction de largeur)
  y: number; // -0.5 → 0.5 (fraction de hauteur)
  opacity: number; // 0.5 → 1
  rotate: number; // degrés
  blend: GlobalCompositeOperation;
  light: number; // intensité lumière dorée 0 → 1
};

export const DEFAULT_SETTINGS: TryOnSettings = {
  scale: 1,
  x: 0,
  y: 0,
  opacity: 0.92,
  rotate: 0,
  blend: 'multiply',
  light: 0.35,
};

/**
 * Le placement n'est plus figé : il vient de la détection de silhouette
 * (voir lib/vision.ts — MediaPipe Pose, gratuit et exécuté sur l'appareil).
 */

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export const fileToDataUrl = (file: File, maxSide = 980): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const img = await loadImage(reader.result as string);
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d')!;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL('image/jpeg', 0.86));
      } catch (e) {
        reject(e);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

/**
 * Rendu du look final.
 * - redimensionne la photo dans le cadre
 * - applique un dégradé de studio + vignettage
 * - incruste la pièce avec un masque doux (feather) pour un fondu réaliste
 * - ajoute la lumière dorée signature et le filigrane OlaShop
 */
export async function renderTryOn(
  canvas: HTMLCanvasElement,
  photoSrc: string,
  product: Product | null,
  s: TryOnSettings,
  opts: { watermark?: boolean; size?: number; anchors?: BodyAnchors | null } = {},
) {
  const OUT = opts.size ?? 1080;
  const photo = await loadImage(photoSrc);
  const ctx = canvas.getContext('2d')!;
  canvas.width = OUT;
  canvas.height = OUT;

  // --- Cadre : recadrage centré façon éditorial ---
  const srcRatio = photo.width / photo.height;
  let sw = photo.width;
  let sh = photo.height;
  if (srcRatio > 1) {
    sw = photo.height;
    sh = photo.height;
  }
  const sx = (photo.width - sw) / 2;
  const sy = (photo.height - sh) * 0.12;

  ctx.clearRect(0, 0, OUT, OUT);
  ctx.fillStyle = '#0a0708';
  ctx.fillRect(0, 0, OUT, OUT);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, sx, sy, sw, sh, 0, 0, OUT, OUT);

  // --- Vignettage studio ---
  const vig = ctx.createRadialGradient(OUT / 2, OUT * 0.45, OUT * 0.2, OUT / 2, OUT * 0.5, OUT * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, OUT, OUT);

  // --- Incrustation de la pièce ---
  if (product) {
    const garment = await loadImage(product.image);
    const zoneName = product.tryOn?.zone ?? 'haut';
    // ancrage réel (MediaPipe / heuristique) si disponible, sinon gabarit
    const anchors = opts.anchors ?? (await detectBody(photo));
    const zone = anchorToZone(anchors, zoneName);
    const w = OUT * zone.w * s.scale;
    const h = w; // les visuels produits sont carrés

    const cx = OUT * (zone.cx + s.x);
    const cy = OUT * (zone.cy + s.y);

    // Masque progressif pour fondre les bords du produit dans la photo
    const layer = document.createElement('canvas');
    layer.width = Math.round(w);
    layer.height = Math.round(h);
    const lctx = layer.getContext('2d')!;
    lctx.imageSmoothingQuality = 'high';
    lctx.drawImage(garment, 0, 0, layer.width, layer.height);

    // fondu radial (feather) sur les bords
    lctx.globalCompositeOperation = 'destination-in';
    const mask = lctx.createRadialGradient(
      layer.width / 2,
      layer.height / 2,
      layer.width * 0.22,
      layer.width / 2,
      layer.height / 2,
      layer.width * 0.52,
    );
    mask.addColorStop(0, 'rgba(0,0,0,1)');
    mask.addColorStop(0.72, 'rgba(0,0,0,0.95)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = mask;
    lctx.fillRect(0, 0, layer.width, layer.height);

    ctx.save();
    ctx.globalAlpha = s.opacity;
    ctx.globalCompositeOperation = s.blend;
    ctx.translate(cx, cy);
    ctx.rotate((s.rotate * Math.PI) / 180);
    ctx.drawImage(layer, -layer.width / 2, -layer.height / 2);
    ctx.restore();

    // liseré doré subtil autour de la pièce pour l'effet "couture"
    ctx.save();
    ctx.globalAlpha = 0.18;
    ctx.globalCompositeOperation = 'screen';
    ctx.translate(cx, cy);
    ctx.rotate((s.rotate * Math.PI) / 180);
    // dégradé directionnel simulé par deux bandes
    const glow = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    glow.addColorStop(0, 'rgba(248,231,176,0)');
    glow.addColorStop(0.5, 'rgba(248,231,176,0.9)');
    glow.addColorStop(1, 'rgba(248,231,176,0)');
    ctx.fillStyle = glow;
    ctx.drawImage(layer, -w / 2, -h / 2);
    ctx.restore();
  }

  // --- Lumière dorée signature ---
  if (s.light > 0) {
    const g = ctx.createLinearGradient(0, 0, OUT, OUT);
    g.addColorStop(0, `rgba(248,231,176,${0.22 * s.light})`);
    g.addColorStop(0.45, `rgba(216,176,92,${0.05 * s.light})`);
    g.addColorStop(1, `rgba(232,96,143,${0.16 * s.light})`);
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, OUT, OUT);
    ctx.globalCompositeOperation = 'source-over';
  }

  // --- Filigrane ---
  if (opts.watermark !== false) {
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.font = `600 ${Math.round(OUT * 0.032)}px "Manrope", sans-serif`;
    ctx.fillStyle = '#f6efe4';
    ctx.textAlign = 'left';
    ctx.fillText('OlaShop', OUT * 0.055, OUT * 0.955);
    ctx.font = `500 ${Math.round(OUT * 0.018)}px "Manrope", sans-serif`;
    ctx.fillStyle = 'rgba(216,176,92,0.9)';
    ctx.fillText('ESSAYAGE IA · COTONOU', OUT * 0.055, OUT * 0.925);
    ctx.restore();
  }

  return canvas;
}

export type TryOnMode = 'corps' | 'visage';

/**
 * Génère l'essayage. Renvoie une data URL.
 * - Photo en pied + vêtement : modèle gratuit IDM-VTON (lib/vton.ts), directement depuis le téléphone.
 * - Selfie ou accessoire : Gemini côté serveur (/api/tryon), qui exige une clé avec facturation.
 */
export async function generateAiTryOn(
  photo: string,
  productId: string,
  mode: TryOnMode,
  signal?: AbortSignal,
): Promise<string> {
  const product = findProduct(productId);
  if (!product) throw new Error('Pièce introuvable.');
  const hfPossible = mode === 'corps' && canUseHf(product);
  if (FEATURES.tryOn.provider === 'hf' && hfPossible) return generateHfTryOn(photo, product);

  // 1. notre serveur (Cloudflare FLUX.2, puis Gemini) — 2. secours gratuit Hugging Face
  let res: Response | null = null;
  try {
    res = await fetch('/api/tryon', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ photo, productId, mode }),
      signal,
    });
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') throw e;
  }
  const data = res ? await res.json().catch(() => ({})) : {};
  if (res?.ok && data.image) return data.image as string;

  const serverDown = !res || [404, 429, 500, 501, 502, 503, 504].includes(res.status);
  if (serverDown && hfPossible) return generateHfTryOn(photo, product);
  if (!res) throw new Error('Connexion impossible. Vérifiez votre réseau.');
  if (serverDown)
    throw new Error('Le service d’essayage est momentanément indisponible. Réessayez dans quelques minutes.');
  throw new Error(data.error ?? `Erreur ${res.status}`);
}

/** Dessine l'image générée dans le canvas (portrait 3:4) avec le filigrane, pour téléchargement / partage. */
export async function drawAiResult(canvas: HTMLCanvasElement, src: string) {
  const img = await loadImage(src);
  const W = 1080;
  const H = Math.round((W * img.height) / img.width);
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, W, H);
  const shade = ctx.createLinearGradient(0, H * 0.82, 0, H);
  shade.addColorStop(0, 'rgba(7,5,6,0)');
  shade.addColorStop(1, 'rgba(7,5,6,0.55)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, H * 0.82, W, H * 0.18);
  ctx.globalAlpha = 0.9;
  ctx.font = `600 ${Math.round(W * 0.034)}px "Manrope", sans-serif`;
  ctx.fillStyle = '#f6efe4';
  ctx.fillText('OlaShop', W * 0.055, H - W * 0.05);
  ctx.font = `500 ${Math.round(W * 0.018)}px "Manrope", sans-serif`;
  ctx.fillStyle = 'rgba(216,176,92,0.95)';
  ctx.fillText('ESSAYAGE VIRTUEL · IMAGE GÉNÉRÉE PAR IA', W * 0.055, H - W * 0.1);
  ctx.globalAlpha = 1;
  return canvas;
}

export const TRYON_STEPS = [
  'Analyse de votre silhouette…',
  'Détection des points d’ancrage…',
  'Drapé du tissu sur votre corps…',
  'Correction de la lumière & des ombres…',
  'Finalisation du look',
];

/** Précharge le modèle de pose et renvoie les ancres pour une photo. */
export async function prepareAnchors(photoSrc: string): Promise<BodyAnchors | null> {
  try {
    const img = await loadImage(photoSrc);
    return await detectBody(img);
  } catch {
    return null;
  }
}
