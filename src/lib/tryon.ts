import type { Product } from '../data/products';
import { anchorToZone, detectBody, type BodyAnchors } from './vision';
import { cutOutGarment, drawShaped, subjectTint, type ShapeKind } from './garment';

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
  opacity: 0.96,
  rotate: 0,
  blend: 'source-over',
  light: 0.28,
};

/**
 * Le placement n'est plus figé : il vient de la détection de silhouette
 * (voir lib/vision.ts — MediaPipe Pose, gratuit et exécuté sur l'appareil).
 */

/** Copie une image dans un canvas (pour l'incrustation). */
export function imageToCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = img.width;
  c.height = img.height;
  c.getContext('2d')!.drawImage(img, 0, 0);
  return c;
}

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

  // --- Cadre : carré centré, jamais déformé ---
  // BUG corrigé : pour une photo verticale on gardait la hauteur entière avec la
  // largeur → l'image était écrasée. On prend désormais un carré de côté
  // min(largeur, hauteur), cadré légèrement vers le haut (visage + buste).
  const side = Math.min(photo.width, photo.height);
  const sx = (photo.width - side) / 2;
  const sy = (photo.height - side) * 0.15;

  ctx.clearRect(0, 0, OUT, OUT);
  ctx.fillStyle = '#0a0708';
  ctx.fillRect(0, 0, OUT, OUT);
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, sx, sy, side, side, 0, 0, OUT, OUT);

  /**
   * Les points de silhouette sont exprimés dans le repère de la PHOTO.
   * Il faut les convertir dans le repère du carré recadré, sinon le vêtement
   * se retrouve décalé (typiquement sur le visage).
   */
  const toCanvas = (a: BodyAnchors): BodyAnchors => {
    const mx = (x: number) => (x * photo.width - sx) / side;
    const my = (y: number) => (y * photo.height - sy) / side;
    const mw = (w: number) => (w * photo.width) / side;
    return {
      head: { x: mx(a.head.x), y: my(a.head.y) },
      shoulders: { x: mx(a.shoulders.x), y: my(a.shoulders.y), width: mw(a.shoulders.width) },
      hips: { x: mx(a.hips.x), y: my(a.hips.y), width: mw(a.hips.width) },
      ankles: { x: mx(a.ankles.x), y: my(a.ankles.y) },
      source: a.source,
      confidence: a.confidence,
    };
  };

  // --- Vignettage studio ---
  const vig = ctx.createRadialGradient(OUT / 2, OUT * 0.45, OUT * 0.2, OUT / 2, OUT * 0.5, OUT * 0.78);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, OUT, OUT);

  // --- Incrustation de la pièce (détourée + mise en forme) ---
  if (product) {
    // PNG déjà détouré si disponible (production) ; sinon détourage à la volée
    const src = product.tryOn?.cutout || product.image;
    const garmentImg = await loadImage(src);
    const sprite = product.tryOn?.cutout
      ? { canvas: imageToCanvas(garmentImg), ratio: garmentImg.width / garmentImg.height }
      : cutOutGarment(garmentImg);
    const zoneName = product.tryOn?.zone ?? 'haut';
    const shape = (product.tryOn?.shape ?? 'robe') as ShapeKind;

    // ancrage anatomique (MediaPipe / heuristique)
    const rawAnchors = opts.anchors ?? (await detectBody(photo));
    const anchors = toCanvas(rawAnchors);
    const zone = anchorToZone(anchors, zoneName);

    // Largeur : on se base sur la largeur réelle épaules/hanches du client
    const bodyHeight = Math.max(0.2, Math.min(1.4, anchors.ankles.y - anchors.shoulders.y));
    let widthPx = OUT * zone.w * s.scale;
    let topY: number;

    if (shape === 'robe' || shape === 'ensemble') {
      // la pièce part du haut des épaules et descend sur les jambes
      const targetH = OUT * bodyHeight * (shape === 'robe' ? 0.92 : 0.76);
      widthPx = Math.min(targetH * sprite.ratio, OUT * 0.66);
      // la pièce démarre un peu au-dessus de la ligne d'épaules (les bretelles/col montent)
      topY = OUT * anchors.shoulders.y - widthPx * 0.07;
    } else if (shape === 'chaussure') {
      widthPx = Math.min(widthPx, OUT * 0.34);
      topY = OUT * anchors.ankles.y - widthPx / sprite.ratio;
    } else if (shape === 'tete' || shape === 'lunettes' || shape === 'turban' || shape === 'boucles') {
      widthPx = Math.min(widthPx, OUT * 0.28);
      topY = OUT * anchors.head.y - widthPx / sprite.ratio / 2;
    } else {
      topY = OUT * zone.cy - widthPx / sprite.ratio / 2;
    }

    const hPx = widthPx / sprite.ratio;
    const cx = OUT * (zone.cx + s.x);
    const cy = topY + hPx / 2 + OUT * s.y;

    const tint = subjectTint(photo);
    ctx.save();
    if (s.blend !== 'source-over') ctx.globalCompositeOperation = s.blend;
    drawShaped(ctx, sprite.canvas, {
      shape,
      cx,
      cy,
      width: widthPx,
      rotate: s.rotate,
      alpha: s.opacity,
      tint,
      tintStrength: 0.5,
    });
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

export const TRYON_STEPS = [
  'Analyse de votre silhouette…',
  'Détection des points d’ancrage…',
  'Drapé du tissu sur votre corps…',
  'Correction de la lumière & des ombres…',
  'Finalisation du look ✦',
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
