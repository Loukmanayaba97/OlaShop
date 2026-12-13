# OlaShop ✦ La mode qui vous couronne

Application de vente en ligne **mobile-first (PWA)** pour la boutique OlaShop (Cotonou, Bénin) :
vêtements, sacs, chaussures et accessoires — avec **essayage virtuel par IA** et **styliste IA**.

## Fonctionnalités

| Module | Détail |
| --- | --- |
| **Catalogue** | 10 pièces, 5 catégories, recherche, filtres (budget, promos), tris |
| **Fiche produit** | Couleurs, tailles, stock, avis, pièces similaires, commande directe WhatsApp |
| **Miroir Magique** | Photo client + pièce → composition du look sur canvas (ancrage par zone, fondu, lumière dorée), réglages live, export JPG, partage natif |
| **Styliste Ola** | Chat IA qui compose une tenue complète selon occasion, budget et style |
| **Panier & commande** | Panier persistant, livraison offerte dès 40 000 F, checkout WhatsApp / Mobile Money / cash |
| **Suivi** | Confirmation animée + timeline de livraison, historique dans le profil |
| **PWA** | Installable, mode hors-ligne, thème noir/or/rose fidèle au logo |

## Démarrer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build de production (PWA)
npm run preview
```

## Architecture

```
src/
  data/products.ts     # catalogue, tarifs, boutique
  lib/store.tsx        # panier, favoris, commandes, profil (localStorage)
  lib/tryon.ts         # moteur d'essayage (canvas) — prêt pour une API IA
  lib/stylist.ts       # moteur de composition de tenues + réponses du styliste
  components/          # navigation, cartes produits, panier, toast
  pages/               # Accueil, Boutique, Produit, Essayage, Styliste, Commande…
```

### Brancher un vrai moteur d'essayage IA

`src/lib/tryon.ts` expose `renderTryOn()`. Il suffit de remplacer la composition canvas par un
appel à un service spécialisé (ex. FASHN.ai, Replicate « IDM-VTON ») :

```ts
const res = await fetch('/api/tryon', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ photo, garment: product.image, category: 'tops' }),
});
```

La photo ne quitte jamais l'appareil dans la démo (traitement 100 % local).

## Identité

Noir profond `#070506` · Or `#D8B05C` · Rose `#E8608F` — Cormorant Garamond + Manrope.
Contact boutique : **+229 67 02 18 11** · Cotonou.
