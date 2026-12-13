# OlaShop ✦ La mode qui vous couronne

Application de vente en ligne **mobile-first (PWA)** pour la boutique OlaShop (Cotonou, Bénin) :
vêtements, sacs, chaussures et accessoires — avec **essayage virtuel par IA** et **styliste IA**.

## Fonctionnalités

| Module | Détail |
| --- | --- |
| **Catalogue** | 10 pièces, 5 catégories, recherche, filtres (budget, promos), tris |
| **Fiche produit** | Couleurs, tailles, stock, avis, pièces similaires, commande directe WhatsApp |
| **Miroir Magique** | Photo client + pièce → **détection de silhouette MediaPipe** (épaules/hanches réelles), composition canvas, fondu, lumière dorée, réglages live, export JPG, partage natif |
| **Styliste Ola** | Chat IA qui compose une tenue complète selon occasion, budget et style |
| **Panier & commande** | Panier persistant, livraison offerte dès 40 000 F, checkout WhatsApp / Mobile Money / cash |
| **Suivi** | Confirmation animée + timeline de livraison, historique dans le profil |
| **PWA** | Installable, mode hors-ligne, thème noir/or/rose fidèle au logo |

## Mode lancement : 100 % gratuit

L'application est conçue pour tourner **sans aucun service payant** au lancement, puis basculer
vers du payant quand la cliente valide — **sans réécrire le code** (`src/lib/config.ts`).

| Brique | Aujourd'hui (0 F) | Plus tard (payant) |
| --- | --- | --- |
| Hébergement | Netlify / Vercel / Cloudflare Pages (offre gratuite) | — |
| Adresse | sous-domaine gratuit | nom de domaine `.bj` |
| Essayage | **IDM-VTON via Hugging Face Spaces** (IA réelle, gratuite) + repli local MediaPipe | FASHN / Replicate (plus rapide, sans file) |
| Styliste | moteur local déterministe | LLM (Gemini palier gratuit → payant) |
| Commandes | WhatsApp + journal Google Sheets | back-office + paiement en ligne |
| Statistiques | Cloudflare Web Analytics (sans cookie) | — |
| Paiement | cash à la livraison / MoMo manuel | MTN MoMo API, FedaPay |

### Essayage IA gratuit (Hugging Face)

Les Spaces publics exposent leur modèle en API. `src/lib/aiTryOn.ts` appelle
**IDM-VTON** sur les GPU gratuits de Hugging Face :

```bash
VITE_TRYON_PROVIDER=hf-space   # IA réelle
VITE_HF_TOKEN=hf_...           # facultatif : compte gratuit → quota plus large
```

Comportement : file d'attente (10–90 s), quota GPU quotidien, puis **repli automatique**
sur l'incrustation locale si le service est saturé. La cliente n'est jamais bloquée.

### Activer une option gratuite

Copier `.env.example` en `.env` et remplir (toutes les variables sont optionnelles) :

```bash
VITE_ORDERS_WEBHOOK=...   # commandes → Google Sheet
VITE_CF_ANALYTICS=...     # visites anonymes
```

### Basculer vers le mode complet

```bash
VITE_MODE=complet
```

L'interface, les textes et les mentions changent automatiquement (`IS_LAUNCH`).

## Démarrer

```bash
npm install
cp .env.example .env   # puis remplir (facultatif, tout fonctionne sans)
npm run dev            # http://localhost:5173
npm run build          # build de production (PWA)
npm run preview
```

> `.env` reste **local** et n'est jamais envoyé sur GitHub (il est dans `.gitignore`).
> Vite n'injecte les variables `VITE_*` qu'au démarrage : **redémarrer `npm run dev`**
> après toute modification du fichier.

### En production (Netlify / Vercel)

Le site est construit depuis GitHub, où `.env` n'existe pas. Il faut donc recopier les
mêmes variables dans l'interface d'hébergement :

`Netlify` → **Site configuration → Environment variables → Add a variable**

Sans cela, l'application démarre avec les valeurs par défaut (essayage local, sans IA).

## Architecture

```
src/
  data/products.ts     # catalogue, tarifs, boutique
  lib/store.tsx        # panier, favoris, commandes, profil (localStorage)
  lib/config.ts        # mode lancement / complet, options gratuites, analytics
  lib/vision.ts        # détection de silhouette (MediaPipe locale + heuristique)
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

La photo ne quitte jamais l'appareil en mode lancement : détection et rendu sont locaux.

Si le modèle MediaPipe n'est pas joignable (hors-ligne, CDN bloqué), une heuristique locale
analyse la luminosité de la photo et estime la silhouette — l'essayage continue de fonctionner.

## Identité

Noir profond `#070506` · Or `#D8B05C` · Rose `#E8608F` — Cormorant Garamond + Manrope.
Contact boutique : **+229 67 02 18 11** · Cotonou.
