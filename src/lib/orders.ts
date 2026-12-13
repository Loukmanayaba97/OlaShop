/**
 * Journalisation des commandes dans un Google Sheet (gratuit) + contact WhatsApp.
 *
 * Ce module est volontairement isolé du reste : il ne contient aucune logique
 * métier, uniquement la sortie « vers l'extérieur ».
 */

const WEBHOOK = ((import.meta.env.VITE_ORDERS_WEBHOOK as string | undefined) ?? '').trim();

/** True si un Google Apps Script est configuré. */
export const ORDERS_WEBHOOK_READY = Boolean(WEBHOOK);

export type OrderPayload = {
  order: string;
  date: string;
  name: string;
  phone: string;
  city: string;
  address?: string;
  note?: string;
  payment: string;
  total: number;
  items: string[];
};

/**
 * Envoie la commande au Google Sheet via un Apps Script déployé en « application web ».
 * `mode: no-cors` : le Sheet n'expose pas d'en-têtes CORS, on n'attend pas de réponse lisible.
 * Sans webhook configuré, la fonction ne fait rien (la commande vit dans le téléphone + WhatsApp).
 */
export async function logOrder(payload: OrderPayload): Promise<boolean> {
  if (!WEBHOOK) return false;
  try {
    await fetch(WEBHOOK, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    return true;
  } catch {
    return false;
  }
}
