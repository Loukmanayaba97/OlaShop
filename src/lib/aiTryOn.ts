/**
 * Essayage IA réel — 100 % gratuit pendant le lancement.
 *
 * Principe : les Spaces Hugging Face publics exposent leur modèle en API.
 * On utilise IDM-VTON (diffusion, drapé réaliste) hébergé gratuitement sur
 * les GPU de Hugging Face. Aucune carte bancaire, aucune clé payante.
 *
 * Limites du gratuit (à connaître et à assumer) :
 *  - file d'attente partagée : 10 à 90 s selon l'affluence
 *  - quota GPU quotidien (2 min sans compte, 5 min avec un compte gratuit)
 *  - le Space peut dormir ou être indisponible
 * → l'application retombe alors automatiquement sur l'incrustation locale.
 */

export type AiResult =
  | { ok: true; image: string; ms: number; engine: string }
  | { ok: false; reason: 'quota' | 'busy' | 'offline' | 'error'; message: string };

/** Spaces publics testés, par ordre de préférence. */
const SPACES = [
  'yisol/IDM-VTON',
  'Nymbo/Virtual-Try-On',
];

const TOKEN = (import.meta.env.VITE_HF_TOKEN as string | undefined) ?? '';

/** True si un token est fourni (recommandé : quota plus large, file plus courte). */
export const AI_HAS_TOKEN = Boolean(TOKEN);

/**
 * Réduit et convertit une image en Blob prêt à l'envoi.
 * On garde une taille raisonnable : au-delà, l'API refuse ou ralentit.
 */
async function prepare(fileOrDataUrl: string, maxSide = 1024): Promise<Blob> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = fileOrDataUrl;
  });
  const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.round(img.width * ratio);
  const h = Math.round(img.height * ratio);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, w, h);
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob'))), 'image/jpeg', 0.9),
  );
}

const classifyError = (e: unknown): AiResult => {
  const msg = String((e as Error)?.message ?? e).toLowerCase();
  if (msg.includes('quota') || msg.includes('429') || msg.includes('too many'))
    return {
      ok: false,
      reason: 'quota',
      message: 'Quota gratuit atteint pour aujourd’hui — rendu local utilisé.',
    };
  if (msg.includes('timeout') || msg.includes('queue') || msg.includes('busy'))
    return { ok: false, reason: 'busy', message: 'Serveur IA très sollicité — rendu local utilisé.' };
  if (msg.includes('network') || msg.includes('fetch') || msg.includes('failed'))
    return { ok: false, reason: 'offline', message: 'Serveur IA injoignable — rendu local utilisé.' };
  return { ok: false, reason: 'error', message: 'IA momentanément indisponible — rendu local utilisé.' };
};

/**
 * Essayage IA.
 * @param person photo du client (data URL)
 * @param garment vêtement sur fond uni (URL ou data URL)
 * @param description description courte de la pièce (améliore le résultat)
 */
export async function aiTryOn(
  person: string,
  garment: string,
  description = 'garment',
  onProgress?: (label: string, pct: number) => void,
): Promise<AiResult> {
  const started = performance.now();

  let personBlob: Blob;
  let garmentBlob: Blob;
  try {
    onProgress?.('Préparation des images…', 8);
    [personBlob, garmentBlob] = await Promise.all([prepare(person), prepare(garment, 900)]);
  } catch {
    return { ok: false, reason: 'error', message: 'Photo illisible.' };
  }

  onProgress?.('Connexion au moteur IA gratuit…', 18);
  const { Client, handle_file } = await import('@gradio/client');

  for (const space of SPACES) {
    try {
      const client = await Client.connect(space, TOKEN ? { token: TOKEN } : undefined);
      onProgress?.('File d’attente du moteur IA…', 32);

      // IDM-VTON attend une image de personne + une image de vêtement,
      // une description textile, et deux options d'affinage.
      const job = client.submit('/tryon', {
        dict: { background: handle_file(personBlob), layers: [], composite: null },
        garm_img: handle_file(garmentBlob),
        garment_des: description,
        is_checked: true,
        is_checked_crop: true,
        denoise_steps: 30,
        seed: 42,
      });

      // suivi de progression (les Spaces renvoient un statut)
      const tick = setInterval(() => {
        onProgress?.('Le moteur IA habille votre photo…', 62);
      }, 2500);

      const res: any = await job;
      clearInterval(tick);

      const out = Array.isArray(res?.data) ? res.data[0] : res?.data;
      const url = typeof out === 'string' ? out : out?.url;
      if (!url) throw new Error('empty result');

      onProgress?.('Finalisation…', 92);
      return {
        ok: true,
        image: url,
        ms: Math.round(performance.now() - started),
        engine: space,
      };
    } catch (e) {
      // on essaie le Space suivant ; si tous échouent, on renvoie l'erreur classée
      const last = classifyError(e);
      if (space === SPACES[SPACES.length - 1]) return last;
      onProgress?.('Nouvelle tentative sur un autre serveur…', 26);
    }
  }

  return { ok: false, reason: 'error', message: 'IA indisponible — rendu local utilisé.' };
}
