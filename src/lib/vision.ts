/**
 * Détection de silhouette — 100 % gratuit et local.
 *
 * Stratégie à deux niveaux :
 *  1. MediaPipe Pose (modèle ~2 Mo, chargé depuis /models, tourne dans le navigateur, sans clé API)
 *     → si disponible, on place le vêtement sur les vraies épaules / hanches / chevilles.
 *  2. Sinon : analyse de luminosité + silhouette (heuristique) → estimation de la boîte du corps.
 *
 * Aucune photo n'est envoyée sur un serveur.
 */

export type BodyAnchors = {
  /** centre de la tête, épaules, poitrine, taille, hanches, genoux, chevilles — en fraction 0→1 */
  head: { x: number; y: number };
  shoulders: { x: number; y: number; width: number };
  hips: { x: number; y: number; width: number };
  ankles: { x: number; y: number };
  source: 'pose' | 'heuristic';
  confidence: number;
};

declare global {
  interface Window {
    Pose?: any;
  }
}

// Modèle officiel MediaPipe (gratuit, servi par Google — aucun compte, aucune clé).
// Si le réseau est indisponible, on bascule automatiquement sur l'heuristique locale.
const MODEL_URL =
  (import.meta.env.VITE_POSE_MODEL as string | undefined) ??
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

let poseLandmarker: any = null;
let loading: Promise<any> | null = null;

/** Charge MediaPipe Tasks Vision depuis le CDN (gratuit). */
async function loadPose() {
  if (poseLandmarker) return poseLandmarker;
  if (loading) return loading;

  loading = (async () => {
    try {
      const vision = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');
      const fileset = await vision.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm',
      );
      poseLandmarker = await vision.PoseLandmarker.createFromOptions(fileset, {
        baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
        runningMode: 'IMAGE',
        numPoses: 1,
      });
      return poseLandmarker;
    } catch {
      return null; // hors-ligne ou CDN bloqué → on retombe sur l'heuristique
    }
  })();

  return loading;
}

const mid = (a: any, b: any) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const dist = (a: any, b: any) => Math.hypot(a.x - b.x, a.y - b.y);

/** Détection MediaPipe. Retourne null si indisponible. */
export async function detectWithPose(img: HTMLImageElement): Promise<BodyAnchors | null> {
  const detector = await loadPose();
  if (!detector) return null;
  try {
    const res = detector.detect(img);
    const lm = res?.landmarks?.[0];
    if (!lm) return null;
    const L_SHOULDER = lm[11];
    const R_SHOULDER = lm[12];
    const L_HIP = lm[23];
    const R_HIP = lm[24];
    const L_ANKLE = lm[27];
    const R_ANKLE = lm[28];
    const nose = lm[0];

    return {
      head: { x: nose.x, y: nose.y },
      shoulders: { ...mid(L_SHOULDER, R_SHOULDER), width: dist(L_SHOULDER, R_SHOULDER) },
      hips: { ...mid(L_HIP, R_HIP), width: dist(L_HIP, R_HIP) },
      ankles: mid(L_ANKLE, R_ANKLE),
      source: 'pose',
      confidence: 0.9,
    };
  } catch {
    return null;
  }
}

/**
 * Heuristique locale : on cherche la colonne de pixels "sujet" (différente du fond)
 * puis on en déduit une boîte corps. Enough pour un cadrage portrait classique.
 */
export function detectHeuristic(img: HTMLImageElement): BodyAnchors {
  const W = 160;
  const H = Math.round((img.height / img.width) * W);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  ctx.drawImage(img, 0, 0, W, H);

  let data: Uint8ClampedArray;
  try {
    data = ctx.getImageData(0, 0, W, H).data;
  } catch {
    // image cross-origin non lisible → fallback géométrique pur
    return fallbackAnchors();
  }

  // Le fond = couleur moyenne des coins
  const corners = [
    0,
    W - 1,
    (H - 1) * W,
    (H - 1) * W + W - 1,
  ].map((i) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]);
  const bg = corners.reduce(
    (acc, p) => [acc[0] + p[0] / 4, acc[1] + p[1] / 4, acc[2] + p[2] / 4],
    [0, 0, 0],
  );

  const rows: { y: number; count: number; minX: number; maxX: number }[] = [];
  for (let y = 0; y < H; y++) {
    let count = 0;
    let minX = W;
    let maxX = 0;
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      const d =
        Math.abs(data[i] - bg[0]) + Math.abs(data[i + 1] - bg[1]) + Math.abs(data[i + 2] - bg[2]);
      if (d > 90) {
        count++;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
    rows.push({ y: y / H, count: count / W, minX: minX / W, maxX: maxX / W });
  }

  const solid = rows.filter((r) => r.count > 0.12);
  if (solid.length < H * 0.2) return fallbackAnchors();

  const top = solid[0].y;
  const bottom = solid[solid.length - 1].y;
  const height = Math.max(0.35, bottom - top);

  // Les épaules ≈ 14 % sous le sommet de la tête ; hanches ≈ 52 %
  const shoulderY = top + height * 0.16;
  const hipY = top + height * 0.52;
  const shoulderRow = rows[Math.min(H - 1, Math.round(shoulderY * H))];
  const hipRow = rows[Math.min(H - 1, Math.round(hipY * H))];

  return {
    head: { x: 0.5, y: top + height * 0.08 },
    shoulders: {
      x: (shoulderRow.minX + shoulderRow.maxX) / 2 || 0.5,
      y: shoulderY,
      width: Math.max(0.18, shoulderRow.maxX - shoulderRow.minX),
    },
    hips: {
      x: (hipRow.minX + hipRow.maxX) / 2 || 0.5,
      y: hipY,
      width: Math.max(0.16, hipRow.maxX - hipRow.minX),
    },
    ankles: { x: 0.5, y: bottom },
    source: 'heuristic',
    confidence: 0.55,
  };
}

function fallbackAnchors(): BodyAnchors {
  return {
    head: { x: 0.5, y: 0.14 },
    shoulders: { x: 0.5, y: 0.3, width: 0.34 },
    hips: { x: 0.5, y: 0.56, width: 0.3 },
    ankles: { x: 0.5, y: 0.93 },
    source: 'heuristic',
    confidence: 0.35,
  };
}

/** Point d'entrée : pose si possible, sinon heuristique. */
export async function detectBody(img: HTMLImageElement): Promise<BodyAnchors> {
  try {
    const pose = await detectWithPose(img);
    if (pose) return pose;
  } catch {
    /* on continue sur l'heuristique */
  }
  try {
    return detectHeuristic(img);
  } catch {
    return fallbackAnchors();
  }
}

/** Convertit les ancres en zone de placement selon la catégorie de la pièce. */
export function anchorToZone(a: BodyAnchors, zone: string) {
  const shoulderToHip = a.hips.y - a.shoulders.y;
  switch (zone) {
    case 'haut':
      return {
        cx: a.shoulders.x,
        cy: a.shoulders.y + shoulderToHip * 0.55,
        w: Math.max(0.5, a.shoulders.width * 2.6),
      };
    case 'bas':
      return {
        cx: a.hips.x,
        cy: a.hips.y + (a.ankles.y - a.hips.y) * 0.45,
        w: Math.max(0.42, a.hips.width * 2.5),
      };
    case 'pieds':
      return { cx: a.ankles.x, cy: a.ankles.y - 0.06, w: Math.max(0.28, a.hips.width * 1.9) };
    case 'tete':
      return { cx: a.head.x, cy: a.head.y + 0.01, w: Math.max(0.2, a.shoulders.width * 1.5) };
    case 'main':
      return {
        cx: a.shoulders.x + a.shoulders.width * 0.95,
        cy: a.hips.y - 0.04,
        w: Math.max(0.16, a.shoulders.width * 1.2),
      };
    default:
      return { cx: a.shoulders.x, cy: a.shoulders.y + shoulderToHip * 0.55, w: 0.6 };
  }
}
