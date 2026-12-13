/**
 * Détourage et adaptation du vêtement — 100 % local, sans service payant.
 *
 * Les photos produits sont prises sur fond uni (studio clair). On :
 *   1. échantillonne la couleur du fond (coins + bords)
 *   2. retire le fond avec un seuil doux (anti-halo) → vêtement seul, fond transparent
 *   3. recadre sur la pièce et garde la proportion réelle
 *   4. recolore légèrement vers la carnation du client pour une incrustation crédible
 *
 * Résultat : plus de rectangle beige collé sur le visage.
 */

export type GarmentSprite = {
  canvas: HTMLCanvasElement;
  /** ratio largeur/hauteur de la pièce détourée */
  ratio: number;
};

const sampleBg = (d: Uint8ClampedArray, w: number, h: number) => {
  const pts: [number, number][] = [
    [2, 2],
    [w - 3, 2],
    [2, h - 3],
    [w - 3, h - 3],
    [Math.floor(w / 2), 2],
    [Math.floor(w / 2), h - 3],
  ];
  let r = 0;
  let g = 0;
  let b = 0;
  for (const [x, y] of pts) {
    const i = (y * w + x) * 4;
    r += d[i];
    g += d[i + 1];
    b += d[i + 2];
  }
  return { r: r / pts.length, g: g / pts.length, b: b / pts.length };
};

/** Retire le fond uni d'une image produit et renvoie le sprite détouré. */
export function cutOutGarment(img: HTMLImageElement, maxSide = 760): GarmentSprite {
  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const W = Math.max(2, Math.round(img.width * scale));
  const H = Math.max(2, Math.round(img.height * scale));

  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, W, H);

  let data: ImageData;
  try {
    data = ctx.getImageData(0, 0, W, H);
  } catch {
    // image non lisible (cross-origin) : on renvoie l'original
    return { canvas: c, ratio: img.width / img.height };
  }

  const d = data.data;
  const bg = sampleBg(d, W, H);

  /**
   * Détourage par diffusion depuis les bords (flood fill).
   * Bien plus robuste qu'un simple seuil global : un fond ivoire et une robe
   * ivoire restent séparés tant qu'une légère différence existe au contour.
   */
  const TOL = 40; // tolérance de couleur par rapport au fond
  const visited = new Uint8Array(W * H);
  const stack: number[] = [];

  // luminance : sert à freiner la diffusion sur les contours du vêtement
  const lum = new Float32Array(W * H);
  for (let i = 0; i < W * H; i++) {
    lum[i] = 0.299 * d[i * 4] + 0.587 * d[i * 4 + 1] + 0.114 * d[i * 4 + 2];
  }

  const nearBg = (i: number) => {
    const o = i * 4;
    const dist = Math.max(
      Math.abs(d[o] - bg.r),
      Math.abs(d[o + 1] - bg.g),
      Math.abs(d[o + 2] - bg.b),
    );
    return dist <= TOL;
  };

  // amorces : tous les pixels du bord
  for (let x = 0; x < W; x++) {
    stack.push(x, (H - 1) * W + x);
  }
  for (let y = 0; y < H; y++) {
    stack.push(y * W, y * W + W - 1);
  }

  while (stack.length) {
    const idx = stack.pop()!;
    if (visited[idx]) continue;
    visited[idx] = 1;
    if (!nearBg(idx)) continue;
    d[idx * 4 + 3] = 0;
    const x = idx % W;
    const y = (idx - x) / W;
    // on ne traverse pas un contour marqué (bord du vêtement)
    const l = lum[idx];
    const canPass = (n: number) => Math.abs(lum[n] - l) < 10;
    if (x > 0 && canPass(idx - 1)) stack.push(idx - 1);
    if (x < W - 1 && canPass(idx + 1)) stack.push(idx + 1);
    if (y > 0 && canPass(idx - W)) stack.push(idx - W);
    if (y < H - 1 && canPass(idx + W)) stack.push(idx + W);
  }

  // adoucissement du contour : les pixels voisins du fond deviennent semi-transparents
  const alphaCopy = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) alphaCopy[i] = d[i * 4 + 3];
  for (let y = 1; y < H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x;
      if (alphaCopy[i] === 0) continue;
      const neighbours =
        alphaCopy[i - 1] + alphaCopy[i + 1] + alphaCopy[i - W] + alphaCopy[i + W];
      if (neighbours < 4 * 255) {
        d[i * 4 + 3] = Math.max(70, Math.min(255, neighbours / 4));
      }
    }
  }

  // --- On ne garde que le plus grand élément connecté (le vêtement) ---
  const label = new Int32Array(W * H).fill(-1);
  let best = -1;
  let bestSize = 0;
  let nextLabel = 0;
  for (let i = 0; i < W * H; i++) {
    if (label[i] !== -1 || d[i * 4 + 3] < 40) continue;
    const queue = [i];
    label[i] = nextLabel;
    let size = 0;
    while (queue.length) {
      const j = queue.pop()!;
      size++;
      const x = j % W;
      const y = (j - x) / W;
      const push = (k: number) => {
        if (label[k] === -1 && d[k * 4 + 3] >= 40) {
          label[k] = nextLabel;
          queue.push(k);
        }
      };
      if (x > 0) push(j - 1);
      if (x < W - 1) push(j + 1);
      if (y > 0) push(j - W);
      if (y < H - 1) push(j + W);
    }
    if (size > bestSize) {
      bestSize = size;
      best = nextLabel;
    }
    nextLabel++;
  }
  for (let i = 0; i < W * H; i++) {
    if (d[i * 4 + 3] > 0 && label[i] !== best) d[i * 4 + 3] = 0;
  }

  // boîte englobante du sujet
  let minX = W;
  let minY = H;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 30) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  ctx.putImageData(data, 0, 0);

  // Recadrage sur la pièce (avec une petite marge)
  if (maxX <= minX || maxY <= minY) {
    return { canvas: c, ratio: W / H };
  }
  const pad = Math.round(Math.min(W, H) * 0.02);
  const cx = Math.max(0, minX - pad);
  const cy = Math.max(0, minY - pad);
  const cw = Math.min(W - cx, maxX - minX + pad * 2);
  const chh = Math.min(H - cy, maxY - minY + pad * 2);

  const out = document.createElement('canvas');
  out.width = cw;
  out.height = chh;
  const octx = out.getContext('2d')!;
  octx.imageSmoothingQuality = 'high';
  octx.drawImage(c, cx, cy, cw, chh, 0, 0, cw, chh);

  const trimmed = trimSprite(out);
  return { canvas: trimmed, ratio: trimmed.width / trimmed.height };
}

/** Teinte moyenne du sujet (pour harmoniser la lumière du vêtement avec la photo). */
export function subjectTint(photo: HTMLImageElement): { r: number; g: number; b: number } {
  const W = 64;
  const H = Math.round((photo.height / photo.width) * W);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(photo, 0, 0, W, H);
  try {
    const d = ctx.getImageData(0, 0, W, H).data;
    let r = 0;
    let g = 0;
    let b = 0;
    let n = 0;
    // on échantillonne la zone centrale (le sujet), pas les bords
    for (let y = Math.round(H * 0.2); y < Math.round(H * 0.8); y++) {
      for (let x = Math.round(W * 0.25); x < Math.round(W * 0.75); x++) {
        const i = (y * W + x) * 4;
        const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
        if (lum < 20 || lum > 245) continue;
        r += d[i];
        g += d[i + 1];
        b += d[i + 2];
        n++;
      }
    }
    if (!n) return { r: 128, g: 128, b: 128 };
    return { r: r / n, g: g / n, b: b / n };
  } catch {
    return { r: 128, g: 128, b: 128 };
  }
}

/**
 * Silhouettes d'incrustation par type de pièce.
 * Coordonnées normalisées 0→1 dans le rectangle de destination.
 * On découpe le vêtement en bandes horizontales dont la largeur suit le corps.
 */
export type ShapeKind = NonNullable<
  NonNullable<import('../data/products').Product['tryOn']>['shape']
>;

const SHAPE_PROFILE: Record<ShapeKind, (t: number) => number> = {
  // t = 0 en haut, 1 en bas
  robe: (t) => {
    if (t < 0.18) return 0.55 + t * 1.1; // épaules
    if (t < 0.38) return 0.75 - (t - 0.18) * 0.9; // buste → taille
    if (t < 0.62) return 0.58 + (t - 0.38) * 0.75; // hanches
    return Math.min(1, 0.76 + (t - 0.62) * 0.62); // jupe évasée
  },
  ensemble: (t) => {
    if (t < 0.16) return 0.6 + t * 1.2;
    if (t < 0.34) return 0.79 - (t - 0.16) * 1.1;
    if (t < 0.5) return 0.59;
    return Math.min(1, 0.6 + (t - 0.5) * 0.55);
  },
  sac: (t) => 0.62 + Math.sin(t * Math.PI) * 0.38,
  chaussure: (t) => 0.7 + Math.sin(t * Math.PI) * 0.3,
  lunettes: (t) => 0.72 + Math.sin(t * Math.PI) * 0.28,
  turban: (t) => 0.68 + Math.sin(t * Math.PI) * 0.32,
  boucles: (t) => 0.6 + Math.sin(t * Math.PI) * 0.4,
};

/**
 * Dessine le vêtement détouré en suivant la silhouette du corps.
 * Chaque bande horizontale est mise à l'échelle selon le profil → plus de rectangle.
 */
/**
 * Recadre le sprite sur sa boîte opaque (le détourage peut laisser des marges
 * transparentes) → indispensable pour que le placement et les proportions soient justes.
 */
export function trimSprite(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  let data: ImageData;
  try {
    data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  } catch {
    return canvas;
  }
  const { width: W, height: H } = canvas;
  let minX = W;
  let minY = H;
  let maxX = -1;
  let maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data.data[(y * W + x) * 4 + 3] > 12) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return canvas;
  const w = maxX - minX + 1;
  const h = maxY - minY + 1;
  if (w === W && h === H) return canvas;
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  out.getContext('2d')!.drawImage(canvas, minX, minY, w, h, 0, 0, w, h);
  return out;
}

export function drawShaped(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  opts: {
    shape: ShapeKind;
    cx: number;
    cy: number;
    width: number;
    rotate: number;
    alpha: number;
    /** 0 → 1 : force de l'adaptation à la lumière de la photo */
    tintStrength?: number;
    tint?: { r: number; g: number; b: number };
  },
) {
  const { cx, cy, width, rotate, alpha, shape } = opts;
  const h = width / (sprite.width / sprite.height);

  // --- calque à la taille finale ---
  const layer = document.createElement('canvas');
  layer.width = Math.max(2, Math.ceil(width));
  layer.height = Math.max(2, Math.ceil(h));
  const lctx = layer.getContext('2d')!;
  lctx.imageSmoothingQuality = 'high';

  // Le vêtement est déjà détouré à sa forme réelle : on le dessine tel quel.
  // (pas de redimensionnement par bandes : cela déformait la pièce)
  lctx.drawImage(sprite, 0, 0, layer.width, layer.height);

  // --- Masque unique : bords latéraux + ourlet ---
  const mask = document.createElement('canvas');
  mask.width = layer.width;
  mask.height = layer.height;
  const mctx = mask.getContext('2d')!;
  mctx.fillStyle = '#fff';
  mctx.fillRect(0, 0, mask.width, mask.height);
  mctx.globalCompositeOperation = 'destination-out';

  const feather = Math.max(5, mask.width * 0.05);
  const gradL = mctx.createLinearGradient(0, 0, feather, 0);
  gradL.addColorStop(0, 'rgba(0,0,0,1)');
  gradL.addColorStop(1, 'rgba(0,0,0,0)');
  mctx.fillStyle = gradL;
  mctx.fillRect(0, 0, feather, mask.height);

  const gradR = mctx.createLinearGradient(mask.width - feather, 0, mask.width, 0);
  gradR.addColorStop(0, 'rgba(0,0,0,0)');
  gradR.addColorStop(1, 'rgba(0,0,0,1)');
  mctx.fillStyle = gradR;
  mctx.fillRect(mask.width - feather, 0, feather, mask.height);

  // ourlet : bas de la pièce fondu (robe, ensemble) — chaussures/lunettes gardent leur contour
  if (shape === 'robe' || shape === 'ensemble') {
    const hem = mask.height * 0.1;
    const gradB = mctx.createLinearGradient(0, mask.height - hem, 0, mask.height);
    gradB.addColorStop(0, 'rgba(0,0,0,0)');
    gradB.addColorStop(1, 'rgba(0,0,0,1)');
    mctx.fillStyle = gradB;
    mctx.fillRect(0, mask.height - hem, mask.width, hem);
  }

  lctx.globalCompositeOperation = 'destination-in';
  lctx.drawImage(mask, 0, 0);
  lctx.globalCompositeOperation = 'source-over';

  // --- harmonisation colorimétrique (lumière de la photo) ---
  if (opts.tintStrength && opts.tint) {
    const base = document.createElement('canvas');
    base.width = layer.width;
    base.height = layer.height;
    base.getContext('2d')!.drawImage(layer, 0, 0);

    lctx.globalCompositeOperation = 'overlay';
    lctx.globalAlpha = Math.min(0.26, opts.tintStrength * 0.26);
    lctx.fillStyle = `rgb(${opts.tint.r},${opts.tint.g},${opts.tint.b})`;
    lctx.fillRect(0, 0, layer.width, layer.height);

    lctx.globalCompositeOperation = 'destination-in';
    lctx.globalAlpha = 1;
    lctx.drawImage(base, 0, 0);
    lctx.globalCompositeOperation = 'source-over';
  }

  // --- incrustation avec ombre portée ---
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.rotate((rotate * Math.PI) / 180);
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = Math.max(6, width * 0.035);
  ctx.shadowOffsetY = Math.max(3, width * 0.012);
  ctx.drawImage(layer, -layer.width / 2, -layer.height / 2);
  ctx.restore();
}
