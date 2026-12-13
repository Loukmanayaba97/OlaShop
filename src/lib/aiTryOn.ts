/**
 * Essayage IA réel — gratuit via les Spaces Hugging Face (IDM-VTON).
 *
 * API exacte (relevée dans le code source du Space) :
 *   POST /call/tryon
 *   inputs  = [imageEditor, garmentImage, prompt, autoMask, autoCrop, denoise, seed]
 *   outputs = [image, maskedImage]
 *
 * L'appel est fait en HTTP direct : plus léger et plus transparent que le SDK,
 * et compatible avec le streaming de progression (Server-Sent Events).
 */

export type AiResult =
  | { ok: true; image: string; ms: number; engine: string }
  | { ok: false; reason: 'quota' | 'busy' | 'offline' | 'error'; message: string };

/** Spaces publics, par ordre de préférence. */
const SPACES = ['yisol/IDM-VTON', 'Nymbo/Virtual-Try-On'];

const TOKEN = ((import.meta.env.VITE_HF_TOKEN as string | undefined) ?? '').trim();
export const AI_HAS_TOKEN = TOKEN.startsWith('hf_');

const MAX_WAIT_MS = 150_000; // au-delà, on rend la main au moteur local

/** Réduit une image et renvoie un Blob JPEG prêt pour l'upload. */
async function prepare(src: string, maxSide = 1024): Promise<Blob> {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => resolve(i);
    i.onerror = () => reject(new Error('image illisible'));
    i.src = src;
  });
  const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.round(img.width * ratio);
  const h = Math.round(img.height * ratio);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d')!.drawImage(img, 0, 0, w, h);
  return new Promise((resolve, reject) =>
    c.toBlob((b) => (b ? resolve(b) : reject(new Error('conversion impossible'))), 'image/jpeg', 0.9),
  );
}

/** Upload d'un fichier vers un Space → renvoie le chemin serveur. */
async function upload(host: string, blob: Blob, name: string): Promise<string> {
  const fd = new FormData();
  fd.append('files', new File([blob], name, { type: 'image/jpeg' }));
  const res = await fetch(`${host}/gradio_api/upload`, {
    method: 'POST',
    body: fd,
    headers: AI_HAS_TOKEN ? { Authorization: `Bearer ${TOKEN}` } : undefined,
  });
  if (!res.ok) throw new Error(`upload ${res.status}`);
  const json = await res.json();
  const path = Array.isArray(json) ? json[0] : json?.files?.[0];
  if (!path) throw new Error('upload vide');
  return path;
}

const classify = (e: unknown): AiResult => {
  const msg = String((e as Error)?.message ?? e).toLowerCase();
  if (msg.includes('quota') || msg.includes('429') || msg.includes('exceeded'))
    return {
      ok: false,
      reason: 'quota',
      message: 'Quota IA gratuit atteint pour aujourd’hui — rendu local appliqué.',
    };
  if (msg.includes('wait') || msg.includes('timeout') || msg.includes('queue'))
    return {
      ok: false,
      reason: 'busy',
      message: 'Moteur IA très sollicité — rendu local appliqué.',
    };
  if (msg.includes('fetch') || msg.includes('network') || msg.includes('failed'))
    return { ok: false, reason: 'offline', message: 'Moteur IA injoignable — rendu local appliqué.' };
  return { ok: false, reason: 'error', message: 'IA momentanément indisponible — rendu local appliqué.' };
};

/** Appelle un Space et attend le résultat final. */
async function callSpace(
  space: string,
  person: Blob,
  garment: Blob,
  description: string,
  onProgress?: (label: string, pct: number) => void,
): Promise<string> {
  const host = `https://${space.replace('/', '-').toLowerCase()}.hf.space`;
  const authHeaders = AI_HAS_TOKEN ? { Authorization: `Bearer ${TOKEN}` } : undefined;

  onProgress?.('Envoi des images au moteur IA…', 22);
  const [personPath, garmentPath] = await Promise.all([
    upload(host, person, 'client.jpg'),
    upload(host, garment, 'piece.jpg'),
  ]);

  onProgress?.('File d’attente du moteur IA…', 34);

  const payload = {
    data: [
      // ImageEditor : { background, layers, composite }
      { background: personPath, layers: [], composite: null },
      garmentPath,
      description,
      true, // masque automatique
      true, // recadrage automatique
      30, // pas de débruitage
      42, // graine
    ],
  };

  const startRes = await fetch(`${host}/gradio_api/call/tryon`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(authHeaders ?? {}) },
    body: JSON.stringify(payload),
  });

  if (startRes.status === 429) throw new Error('quota 429');
  if (!startRes.ok) throw new Error(`call ${startRes.status}`);
  const { event_id: eventId } = await startRes.json();
  if (!eventId) throw new Error('pas d’event_id');

  // --- lecture du flux SSE
  const stream = await fetch(`${host}/gradio_api/call/tryon/${eventId}`, {
    headers: { Accept: 'text/event-stream', ...(authHeaders ?? {}) },
  });
  if (!stream.ok || !stream.body) throw new Error(`stream ${stream.status}`);

  const reader = stream.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  const deadline = Date.now() + MAX_WAIT_MS;
  let lastProgress = 40;

  while (Date.now() < deadline) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (!line.startsWith('data:')) continue;
      const raw = line.slice(5).trim();
      if (!raw || raw === '[DONE]') continue;

      let evt: any;
      try {
        evt = JSON.parse(raw);
      } catch {
        continue;
      }

      if (evt?.msg === 'process_generating' || evt?.msg === 'estimation') {
        lastProgress = Math.min(88, lastProgress + 4);
        onProgress?.('Le moteur IA habille votre photo…', lastProgress);
      }

      if (evt?.msg === 'process_completed') {
        const out = evt?.output?.data?.[0];
        const url = typeof out === 'string' ? out : out?.url;
        if (!url) throw new Error('résultat vide');
        onProgress?.('Finalisation…', 94);
        return url.startsWith('http') ? url : `${host}/gradio_api/file=${url}`;
      }

      if (evt?.msg === 'unexpected_error' || evt?.success === false) {
        throw new Error(String(evt?.output?.error ?? 'erreur du Space'));
      }
    }
  }

  throw new Error('timeout queue');
}

/**
 * Essayage IA gratuit.
 * @param person photo du client (data URL)
 * @param garment vêtement (URL ou data URL)
 * @param description description textile (« robe longue dorée en satin »)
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
    [personBlob, garmentBlob] = await Promise.all([prepare(person), prepare(garment, 900)]);
  } catch {
    return { ok: false, reason: 'error', message: 'Photo illisible.' };
  }

  let lastError: AiResult = {
    ok: false,
    reason: 'error',
    message: 'IA indisponible — rendu local appliqué.',
  };

  for (const space of SPACES) {
    try {
      const image = await callSpace(space, personBlob, garmentBlob, description, onProgress);
      return {
        ok: true,
        image,
        ms: Math.round(performance.now() - started),
        engine: space,
      };
    } catch (e) {
      lastError = classify(e);
      onProgress?.('Nouvelle tentative…', 28);
    }
  }

  return lastError;
}
