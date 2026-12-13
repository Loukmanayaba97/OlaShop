import { PRODUCTS, formatPrice, type Product } from '../data/products';

export type Occasion = 'mariage' | 'bureau' | 'soiree' | 'eglise' | 'decontracte' | 'rendezvous';
export type Style = 'classique' | 'glamour' | 'minimal' | 'audacieux';

export type StylistContext = {
  occasion: Occasion | null;
  budget: number;
  style: Style | null;
};

export const OCCASIONS: { id: Occasion; label: string }[] = [
  { id: 'mariage', label: 'Mariage' },
  { id: 'soiree', label: 'Soirée' },
  { id: 'bureau', label: 'Bureau' },
  { id: 'eglise', label: 'Culte' },
  { id: 'rendezvous', label: 'Rendez-vous' },
  { id: 'decontracte', label: 'Décontracté' },
];

export const STYLES: { id: Style; label: string }[] = [
  { id: 'classique', label: 'Classique' },
  { id: 'glamour', label: 'Glamour' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'audacieux', label: 'Audacieux' },
];

const matchesOccasion = (p: Product, o: Occasion): boolean => {
  switch (o) {
    case 'mariage':
      return p.category === 'robes' || p.category === 'accessoires';
    case 'soiree':
      return p.category === 'robes' || p.category === 'sacs' || p.category === 'chaussures';
    case 'bureau':
      return p.category === 'hauts' || p.category === 'sacs';
    case 'eglise':
      return p.category === 'robes' || p.category === 'accessoires' || p.category === 'hauts';
    case 'rendezvous':
      return p.category === 'robes' || p.category === 'chaussures' || p.category === 'accessoires';
    default:
      return p.category === 'chaussures' || p.category === 'hauts';
  }
};

/** Compose une tenue : 1 pièce maîtresse + chaussures + accessoire, dans le budget. */
export function composeOutfit(ctx: StylistContext): { outfit: Product[]; total: number; message: string } {
  const occasion = ctx.occasion ?? 'soiree';
  const pool = PRODUCTS.filter((p) => matchesOccasion(p, occasion));

  const hero =
    [...pool]
      .filter((p) => p.category === 'robes' || p.category === 'hauts')
      .sort((a, b) => {
        // critères réels uniquement : place dans le budget, style demandé (aucune popularité inventée)
        const score = (p: Product) =>
          (p.price <= ctx.budget * 0.6 ? 10 : p.price <= ctx.budget ? 5 : -20) +
          (ctx.style === 'glamour' ? (p.category === 'robes' ? 8 : 0) : 0) +
          (ctx.style === 'minimal' ? (p.category === 'hauts' ? 6 : 0) : 0) +
          (ctx.style === 'audacieux' && p.tryOn?.tint.includes('E8') ? 5 : 0);
        return score(b) - score(a);
      })[0] ?? PRODUCTS[0];

  const shoes = [...PRODUCTS]
    .filter((p) => p.category === 'chaussures' && p.id !== hero.id)
    .sort((a, b) => {
      const preferSneaker = occasion === 'decontracte' || occasion === 'bureau';
      const aS = a.id.includes('sneakers') ? 1 : 0;
      const bS = b.id.includes('sneakers') ? 1 : 0;
      return preferSneaker ? bS - aS : aS - bS;
    })[0];

  const acc = pool.find((p) => p.category === 'accessoires' && p.id !== hero.id) ?? PRODUCTS.find((p) => p.category === 'accessoires')!;

  let outfit = [hero, shoes, acc].filter(Boolean) as Product[];
  // respect du budget : on retire l'accessoire puis les chaussures si nécessaire
  while (outfit.reduce((n, p) => n + p.price, 0) > ctx.budget && outfit.length > 1) {
    outfit = outfit.slice(0, -1);
  }
  const total = outfit.reduce((n, p) => n + p.price, 0);
  const occLabel = OCCASIONS.find((o) => o.id === occasion)?.label ?? 'votre occasion';

  const message =
    `Pour ${occLabel.toLowerCase()}, je vous vois très bien avec « ${hero.name} » — ${hero.tagline.toLowerCase()}. ` +
    `J’ajoute ${shoes?.name ?? 'une paire assortie'} et ${acc?.name ?? 'un accessoire doré'} pour la touche finale. ` +
    `Total : ${formatPrice(total)}, ` +
    (total <= ctx.budget ? 'dans votre budget.' : 'on peut ajuster si besoin.') +
    ' Vous voulez l’essayer virtuellement ?';

  return { outfit, total, message };
}

export const QUICK_REPLIES = [
  'Montre-moi une tenue de soirée',
  'Quelque chose pour un mariage',
  'Une tenue de bureau chic',
  'Un look décontracté',
  'Quel sac avec la Robe Majesté ?',
];

/** Réponse du styliste pour la démo conversationnelle. */
export function reply(input: string, ctx: StylistContext): string {
  const s = input.toLowerCase();
  if (/(bonjour|salut|hello|bonsoir)/.test(s))
    return 'Bonjour et bienvenue chez OlaShop. Je suis Ola, votre styliste. Dites-moi l’occasion, et je compose le look parfait.';
  if (/(merci|super|parfait)/.test(s))
    return 'Avec plaisir. Voulez-vous que j’ajoute cette tenue à votre panier ?';
  if (/(taille|mesure)/.test(s))
    return 'Nos tailles vont du S au XL (36–41 pour les chaussures). En cas d’hésitation, prenez la taille au-dessus : nos échanges sont gratuits sous 7 jours.';
  if (/(livraison|delai|délai)/.test(s))
    return 'Livraison en 24 à 48h à Cotonou, 1 500 F — offerte dès 40 000 F d’achat. Nous livrons aussi dans tout le Bénin sur demande.';
  if (/(prix|budget|cher)/.test(s))
    return `Nos pièces vont de 8 500 F à 32 000 F. Avec votre budget de ${formatPrice(ctx.budget)}, je peux composer une tenue complète.`;
  if (/(essay|photo|miroir)/.test(s))
    return 'Le Miroir vous permet de vous voir porter la pièce : ajoutez une photo en pied ou un selfie dans l’onglet Miroir, et votre portrait arrive en quelques secondes.';
  if (/(sac)/.test(s))
    return 'Pour un sac, le Sac Majesté (32 000 F) est notre signature. Plus léger et soirée : la Pochette Rose (18 500 F).';
  return `Bonne idée. ${composeOutfit(ctx).message}`;
}


/**
 * Réponse enrichie si une clé Gemini gratuite est fournie (VITE_GEMINI_KEY).
 * Sans clé : aucune requête réseau, le moteur local répond (mode lancement).
 *
 * TODO sécurité : toute variable VITE_* est copiée dans le JavaScript public, donc cette clé
 * serait visible par n'importe qui. À déplacer côté serveur (comme /api/tryon) avant de l'activer.
 */
export async function replySmart(input: string, ctx: StylistContext): Promise<string> {
  const key = import.meta.env.VITE_GEMINI_KEY as string | undefined;
  if (!key) return reply(input, ctx);

  const catalogue = PRODUCTS.map(
    (p) => `${p.name} | ${p.category} | ${p.price} F | ${p.tagline}`,
  ).join('\n');

  const prompt = `Tu es Ola, styliste de la boutique OlaShop à Cotonou (Bénin).
Ton : chaleureux, élégant, concis (3 phrases max), tu tutoies ou vouvoies avec respect, sans emoji.
Occasion : ${ctx.occasion ?? 'non précisée'} · Budget : ${ctx.budget} F · Style : ${ctx.style ?? 'libre'}.
Catalogue (nom | catégorie | prix | description) :
${catalogue}
Réponds uniquement en français, sans listes à puces, en recommandant des pièces du catalogue.`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${key}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: prompt }] },
          contents: [{ role: 'user', parts: [{ text: input }] }],
          generationConfig: { temperature: 0.8, maxOutputTokens: 220 },
        }),
      },
    );
    if (!res.ok) return reply(input, ctx);
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text?.trim() || reply(input, ctx);
  } catch {
    return reply(input, ctx); // hors-ligne → moteur local
  }
}
