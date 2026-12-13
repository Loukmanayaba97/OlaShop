/**
 * Configuration OlaShop.
 *
 * Deux modes :
 *  - "lancement" : tout fonctionne sans aucun service payant (100 % gratuit, 0 F/mois)
 *  - "complet"   : on active les services payants quand la cliente a validé
 *
 * Pour basculer : changer `MODE` ci-dessous, ou définir VITE_MODE=complet au build.
 */

export type Mode = 'lancement' | 'complet';

const envMode = (import.meta.env.VITE_MODE as Mode | undefined) ?? undefined;

export const MODE: Mode = envMode === 'complet' ? 'complet' : 'lancement';
export const IS_LAUNCH = MODE === 'lancement';

/**
 * Chaque fonctionnalité a un fournisseur.
 * "local" = gratuit, exécuté dans le navigateur ou via WhatsApp.
 * Les autres valeurs = services payants, à activer plus tard.
 */
export const FEATURES = {
  /**
   * Essayage :
   *  - "local"    → incrustation canvas sur l'appareil (instantané, hors-ligne)
   *  - "hf-space" → IA réelle, gratuite, via les Spaces Hugging Face (IDM-VTON)
   *  - "fashn"    → service payant, pour plus tard
   */
  tryOn: {
    provider: (import.meta.env.VITE_TRYON_PROVIDER as 'local' | 'hf-space' | 'fashn' | undefined) ??
      ('hf-space' as 'local' | 'hf-space' | 'fashn'),
    /** Détection de silhouette : MediaPipe Pose (gratuit, dans le navigateur) */
    poseDetection: true,
  },
  /** Styliste : moteur local déterministe (gratuit) → plus tard LLM */
  stylist: {
    provider: 'local' as 'local' | 'gemini' | 'openai',
  },
  /** Commande : WhatsApp + journalisation Google Sheets (gratuit) */
  orders: {
    /** URL d'un Google Apps Script déployé en "application web" (gratuit) */
    webhook: (import.meta.env.VITE_ORDERS_WEBHOOK as string | undefined) ?? '',
    whatsapp: true,
  },
  /** Analytics : Cloudflare Web Analytics (gratuit, sans cookie) */
  analytics: {
    /** jeton à coller quand le compte Cloudflare est créé */
    cloudflareToken: (import.meta.env.VITE_CF_ANALYTICS as string | undefined) ?? '',
  },
} as const;

/** Appelé une fois au démarrage. */
export function initAnalytics() {
  const token = FEATURES.analytics.cloudflareToken;
  if (!token) return; // mode lancement : aucune trace, aucun cookie
  const s = document.createElement('script');
  s.defer = true;
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.dataset.cfBeacon = JSON.stringify({ token });
  document.head.appendChild(s);
}

/**
 * Journalisation gratuite des commandes dans un Google Sheet.
 * Sans webhook configuré : ne fait rien (la commande vit dans le téléphone + WhatsApp).
 */
export async function logOrder(payload: Record<string, unknown>) {
  const url = FEATURES.orders.webhook;
  if (!url) return { ok: false, reason: 'no-webhook' as const };
  try {
    await fetch(url, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    return { ok: true as const };
  } catch {
    return { ok: false as const, reason: 'network' };
  }
}
