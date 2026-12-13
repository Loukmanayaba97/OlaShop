/**
 * Essayage réaliste GRATUIT : modèle IDM-VTON hébergé sur Hugging Face (Space public « yisol/IDM-VTON »).
 *
 * - Appelé directement depuis le téléphone de la cliente : pas de serveur, pas de clé, pas de délai
 *   d'expiration Netlify. Le quota GPU gratuit est compté par visiteur (adresse IP).
 * - Fonctionne pour les VÊTEMENTS (robes, ensembles) sur une photo EN PIED ou à mi-corps.
 * - Ne gère pas le selfie seul ni les accessoires : ces cas passent par Gemini (/api/tryon).
 * - Limites d'un service gratuit : file d'attente aux heures chargées, quota quotidien par visiteur.
 *   Pour la production, prévoir un service payant (Gemini avec facturation, FASHN…).
 */
import type { Product } from '../data/products';
import { loadImage } from './tryon';

const SPACE = (import.meta.env.VITE_HF_SPACE as string | undefined) || 'yisol/IDM-VTON';

/** Catégories que le modèle sait habiller. */
export const HF_CATEGORIES: Product['category'][] = ['robes', 'hauts'];
export const canUseHf = (p: Product) => HF_CATEGORIES.includes(p.category);

/**
 * Le modèle travaille au format 3:4 (768 × 1024). On y place la photo ENTIÈRE (sans la rogner),
 * sur un fond flouté de la même photo, pour que tout le corps soit habillé.
 */
async function toModelFrame(photo: string): Promise<Blob> {
  const img = await loadImage(photo);
  const W = 768;
  const H = 1024;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  // fond : la photo agrandie et floutée
  const cover = Math.max(W / img.width, H / img.height);
  ctx.filter = 'blur(24px) brightness(0.9)';
  ctx.drawImage(img, (W - img.width * cover) / 2, (H - img.height * cover) / 2, img.width * cover, img.height * cover);
  ctx.filter = 'none';
  // la photo entière, centrée
  const contain = Math.min(W / img.width, H / img.height);
  const w = img.width * contain;
  const h = img.height * contain;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  return new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('photo'))), 'image/jpeg', 0.92));
}

function describe(p: Product) {
  return `${p.name}, ${p.tagline}`.slice(0, 120);
}

export async function generateHfTryOn(photo: string, product: Product): Promise<string> {
  const [{ Client, handle_file }, person, garment] = await Promise.all([
    import('@gradio/client'),
    toModelFrame(photo),
    fetch(product.image).then((r) => {
      if (!r.ok) throw new Error('Photo de la pièce introuvable.');
      return r.blob();
    }),
  ]);

  let app;
  try {
    app = await Client.connect(SPACE);
  } catch {
    throw new Error('Le service d’essayage gratuit est indisponible. Réessayez dans quelques minutes.');
  }

  const run = () =>
    app.predict('/tryon', [
      { background: handle_file(person), layers: [], composite: null },
      handle_file(garment),
      describe(product),
      true, // masque automatique
      true, // recadrage automatique
      30, // étapes
      42, // graine
    ]);

  let res;
  for (let attempt = 0; ; attempt++) {
    try {
      res = await run();
      break;
    } catch (e) {
      const msg = String((e as { message?: string })?.message ?? e);
      // GPU partagé saturé : on retente une fois automatiquement
      if (/no gpu was available/i.test(msg)) {
        if (attempt < 1) continue;
        throw new Error('Le service d’essayage gratuit est très demandé en ce moment. Réessayez dans quelques minutes.');
      }
      if (/quota|exceeded/i.test(msg))
        throw new Error('Le quota d’essayages gratuits est atteint pour aujourd’hui. Réessayez plus tard.');
      throw new Error('L’essayage n’a pas abouti. Essayez une photo de face, debout, bien éclairée.');
    }
  }

  const out = (res.data as { url?: string }[])?.[0]?.url;
  if (!out) throw new Error('Aucune image reçue. Réessayez.');
  // on récupère l'image en data URL pour l'afficher, l'enregistrer et la partager
  const blob = await (await fetch(out)).blob();
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result as string);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });
}
