# OlaShop ✦ La mode qui vous couronne

Boutique en ligne **mobile-first (PWA)** pour OlaShop — Cotonou, Bénin.
Vêtements, sacs, chaussures et accessoires, avec **essayage virtuel par IA** et **styliste automatique**.

> **Coût de fonctionnement : 0 F.** Hébergement gratuit, essayage IA gratuit, commandes par
> WhatsApp, statistiques gratuites. Les services payants sont préparés mais désactivés.

---

## 1. Sommaire

- [Démarrage rapide](#2-démarrage-rapide)
- [Fonctionnalités](#3-fonctionnalités)
- [Architecture](#4-architecture)
- [L'essayage virtuel en détail](#5-lessayage-virtuel-en-détail)
- [Configuration et coûts](#6-configuration-et-coûts)
- [Déploiement gratuit](#7-déploiement-gratuit)
- [Tests et vérifications](#8-tests-et-vérifications)
- [Guide de passation](#9-guide-de-passation--à-lire-par-la-cliente)
- [Limites connues et feuille de route](#10-limites-connues-et-feuille-de-route)

---

## 2. Démarrage rapide

```bash
npm install
cp .env.example .env     # facultatif : tout fonctionne sans
npm run dev              # http://localhost:5173
```

| Commande | Effet |
| --- | --- |
| `npm run dev` | serveur de développement (accessible sur le réseau local) |
| `npm run build` | build de production + génération de la PWA |
| `npm run preview` | prévisualisation du build |
| `npm run typecheck` | vérification TypeScript |

**Prérequis** : Node.js 18+ (testé sur Node 22).

> `.env` n'est **jamais** publié (présent dans `.gitignore`).
> Vite ne lit les variables `VITE_*` qu'au démarrage : **redémarrer** après modification.

---

## 3. Fonctionnalités

### Parcours client

| Écran | Ce qu'il fait |
| --- | --- |
| **Accueil** | Hero éditorial, catégories, bandeaux Miroir IA et Styliste, nouveautés, best-sellers, contact boutique |
| **Boutique** | Recherche, filtres (budget, promos), 4 tris, 10 pièces sur 5 catégories |
| **Fiche produit** | Couleurs, tailles, stock restant, avis, pièces similaires, commande directe WhatsApp |
| **Miroir Magique** | Essayage virtuel : photo + pièce → rendu IA ou local, réglages live, export JPG, partage natif |
| **Styliste Ola** | Chat : occasion + budget + style → tenue complète composée, ajoutable au panier |
| **Panier** | Persistant, livraison offerte dès 40 000 F, quantités, suppression |
| **Commande** | Coordonnées, 3 moyens de paiement, récapitulatif, confirmation WhatsApp |
| **Confirmation** | Animation, numéro de commande, timeline de livraison, contact |
| **Favoris / Profil** | Wishlist persistante, historique de commandes, avantages membre, réinitialisation démo |

### Détails d'expérience

- Thème noir profond / or métallique / rose, fidèle au logo (Cormorant Garamond + Manrope)
- Animations discrètes (framer-motion), transitions de page, confettis à la confirmation
- **PWA installable** : manifeste, service worker, mode hors-ligne, icône personnalisée
- Données persistées localement (`localStorage`) : panier, favoris, profil, commandes

---

## 4. Architecture

```
src/
├── App.tsx                  routes + transitions ; la barre de navigation est rendue
│                            HORS du conteneur animé (voir « pièges » ci-dessous)
├── main.tsx                 point d'entrée : StoreProvider, analytics, CSS global
│
├── data/
│   └── products.ts          catalogue, catégories, tarifs, infos boutique
│
├── lib/
│   ├── store.tsx            état global : panier, favoris, commandes, profil, toasts
│   ├── config.ts            mode lancement/complet, features, analytics
│   ├── orders.ts            journal Google Sheets (isolé du reste)
│   ├── aiTryOn.ts           ESSAYAGE IA GRATUIT (Hugging Face, HTTP direct)
│   ├── tryon.ts             rendu local de secours (canvas)
│   ├── vision.ts            détection de silhouette (MediaPipe + heuristique)
│   ├── garment.ts           détourage à la volée, masques, harmonisation couleur
│   └── stylist.ts           moteur de composition de tenues + réponses
│
├── components/
│   ├── Chrome.tsx           barre du haut + barre d'onglets
│   ├── ProductCard.tsx      carte produit (badges, favori, Essayage IA)
│   ├── CartSheet.tsx        panier en panneau glissant
│   └── Toast.tsx            notifications
│
├── pages/                   Home, Shop, ProductDetail, TryOn, Stylist,
│                            Wishlist, Checkout, Confirmation, Profile
│
├── styles/global.css        design system (variables, composants, animations)
└── types/remote.d.ts        déclaration du CDN MediaPipe

public/
├── logo.png                 logo de la boutique
├── img/                     visuels catalogue (fond crème)
│   └── cut/                 10 PNG détourés (fond transparent) pour l'essayage
└── icons/                   icônes PWA
```

### Trois pièges déjà résolus (à ne pas réintroduire)

1. **Barre de navigation** : elle doit rester **hors** de tout conteneur animé.
   Un `transform` sur un parent crée un bloc englobant et casse le `position: fixed`.
2. **Cadrage des photos** : ne jamais étirer une photo verticale dans un carré
   (utiliser un carré centré + conversion des points de silhouette dans le repère recadré).
3. **Canvas** : ne jamais dessiner un canvas sur lui-même ; construire les masques dans un
   canvas séparé puis appliquer `destination-in`.

---

## 5. L'essayage virtuel en détail

### Chaîne de traitement

```
Photo cliente ──► détection de silhouette ──► ancrage (épaules / hanches / chevilles)
                                                  │
Pièce produit (PNG détouré) ──► masque + ombre ───┴──► rendu
                                                  │
                    ┌─────────────────────────────┴─────────────────────────┐
                    │                                                       │
              MOTEUR IA GRATUIT                                    RENDU LOCAL (secours)
        IDM-VTON via Hugging Face                                 canvas, instantané
        (drapé photoréaliste, 10-60 s)                    (incrustation, hors-ligne)
```

### Mode 1 — IA gratuite (par défaut)

`src/lib/aiTryOn.ts` appelle le Space Hugging Face **IDM-VTON** en HTTP direct :

```
POST https://yisol-idm-vton.hf.space/gradio_api/call/tryon
     inputs = [imageEditor, garmentImage, prompt, autoMask, autoCrop, denoise, seed]
```

- upload des images → création d'un job → lecture du flux SSE de progression
- **second Space** en secours (`Nymbo/Virtual-Try-On`) si le premier échoue
- **délai maximum** de 150 s, puis abandon propre

### Mode 2 — Rendu local (secours automatique)

`src/lib/tryon.ts` compose l'image sur un canvas, dans le téléphone :

- détection de silhouette par **MediaPipe Pose** (modèle Google gratuit, chargé à la demande)
- repli sur une **heuristique** (analyse de luminosité / colonnes du sujet) si le modèle est indisponible
- placement anatomique, fondu des bords, harmonisation colorimétrique, ombre portée
- **une photo ne quitte jamais l'appareil** dans ce mode

### Quand l'IA échoue

| Situation | Ce que voit la cliente |
| --- | --- |
| Quota GPU atteint | Message clair + rendu local immédiat |
| Space saturé / en veille | Deuxième Space tenté, puis rendu local |
| Pas de réseau | Rendu local, aucune erreur bloquante |

**La cliente obtient toujours une image.** C'est la règle de conception.

### Qualité des visuels produits

Les 10 pièces disposent de **deux jeux d'images** :

- `public/img/p-*.jpg` — visuels catalogue (produit détouré sur fond crème, ombre douce)
- `public/img/cut/*.png` — PNG à fond transparent, utilisés par le rendu local

---

## 6. Configuration et coûts

### Variables (`.env`)

| Variable | Rôle | Obligatoire |
| --- | --- | --- |
| `VITE_MODE` | `lancement` (gratuit) ou `complet` (payant) | non |
| `VITE_TRYON_PROVIDER` | `hf-space` (IA gratuite) ou `local` | non |
| `VITE_HF_TOKEN` | jeton Hugging Face gratuit → quota plus large | recommandé |
| `VITE_ORDERS_WEBHOOK` | URL Apps Script → commandes dans un Google Sheet | non |
| `VITE_CF_ANALYTICS` | jeton Cloudflare Web Analytics | non |
| `VITE_GEMINI_KEY` | styliste propulsé par un LLM (palier gratuit) | non |

### Ce qui est gratuit aujourd'hui

| Besoin | Solution | Coût |
| --- | --- | --- |
| Hébergement | Netlify / Vercel / Cloudflare Pages | 0 F |
| Adresse | sous-domaine `olashop.netlify.app` | 0 F |
| Application installable | manifeste + service worker inclus | 0 F |
| Essayage IA | Spaces Hugging Face (IDM-VTON) | 0 F |
| Détection de silhouette | MediaPipe dans le navigateur | 0 F |
| Styliste | moteur local | 0 F |
| Commandes | WhatsApp + Google Sheets | 0 F |
| Statistiques | Cloudflare Web Analytics | 0 F |
| Paiement | Mobile Money manuel / espèces | 0 F |

### Ce qui deviendra payant

| Besoin | Service | Ordre de prix |
| --- | --- | --- |
| Essayage photoréaliste sans file d'attente | FASHN.ai / Replicate | ~30–90 F par essai |
| Licence commerciale du modèle | IDM-VTON (CC BY-NC-SA) | demande en cours |
| Styliste avancé | Gemini / OpenAI | ~0,01 € / message |
| Encaissement en ligne | MTN MoMo API / FedaPay | commission / transaction |
| Nom de domaine `.bj` | registrar local | ~15 000 F / an |

**Bascule** : changer `VITE_MODE=complet` et le fournisseur dans `src/lib/config.ts`.
L'interface adapte automatiquement ses textes (via `IS_LAUNCH`).

---

## 7. Déploiement gratuit

### Netlify (recommandé, 3 minutes)

1. **app.netlify.com** → *Add new site* → *Import an existing project* → GitHub → `OlaShop`
2. Réglages détectés automatiquement : build `npm run build`, dossier `dist`
3. **Site configuration → Environment variables** → recopier les variables du `.env`
   (au minimum `VITE_TRYON_PROVIDER=hf-space` et `VITE_HF_TOKEN`)
4. Déployer → l'URL `https://<nom>.netlify.app` est prête et installable sur mobile

> Sans les variables, le site fonctionne quand même, mais avec le rendu local uniquement.

### Autres hébergeurs

`vercel` ou `cloudflare-pages` : mêmes réglages, le fichier `netlify.toml` sert de référence.

---

## 8. Tests et vérifications

| Vérification | Comment |
| --- | --- |
| Build de production | `npm run build` (TypeScript + Vite + PWA) |
| Rendu des 9 routes sans erreur | `npm run smoke` (DOM virtuel, 9/9 attendu) |

### Documentation

| Fichier | Contenu |
| --- | --- |
| `README.md` | présentation, architecture, configuration, coûts |
| `docs/ETAT-DU-PROJET.md` | ce qui marche, décisions, risques, prochaines actions |
| `docs/DEPLOIEMENT.md` | mise en ligne gratuite, pas à pas |
| `CHANGELOG.md` | historique des versions et corrections |
| `.env.example` | toutes les variables, commentées |
| Essayage | test manuel : photo en pied + pièce → observer le badge « Rendu IA » / « Rendu local » |
| Commande | panier → commande → confirmation + message WhatsApp pré-rempli |
| PWA | ouvrir sur mobile → « Ajouter à l'écran d'accueil » → mode avion → l'app s'ouvre |

---

## 9. Guide de passation — à lire par la cliente

**Ce que l'application fait pour vous**

- Vos clientes parcourent la collection depuis leur téléphone, filtrent par budget, mettent en favori.
- Elles peuvent **essayer une pièce sur leur propre photo** avant d'acheter.
- Elles composent une tenue complète avec le styliste, selon l'occasion et leur budget.
- Elles passent commande : vous recevez un message WhatsApp déjà rempli avec les articles.

**Ce que vous devez savoir**

- L'essayage IA est gratuit mais peut prendre 10 à 60 secondes, ou être indisponible aux heures
  de forte affluence (quota partagé). Dans ce cas, l'app affiche automatiquement un rendu simplifié :
  la cliente n'est jamais bloquée.
- Pour les meilleures photos : debout, de face, tout le corps visible, sur fond simple.
- Les commandes sont à confirmer par WhatsApp. Aucun paiement n'est débité en ligne.

**Ce que vous pouvez changer sans développeur**

- Prix, noms, descriptions, tailles, couleurs : `src/data/products.ts`
- Photos : remplacer les fichiers de `public/img/` (mêmes noms)
- Numéro WhatsApp, seuil de livraison offerte : `SHOP` dans `src/data/products.ts`

---

## 10. Limites connues et feuille de route

### Limites assumées

1. **Le rendu local est une incrustation 2D** : la pièce est bien placée et fondue, mais ne se
   déforme pas selon les plis du corps. Le rendu IA corrige cela.
2. **Le gratuit a un quota.** File d'attente possible ; la bascule vers un service payant
   supprime l'attente.
3. **Le catalogue est une démonstration** : 10 pièces, visuels générés. À remplacer par les
   vraies photos de la boutique.
4. **Aucun paiement réel n'est encaissé** en ligne dans cette version.
5. **Le jeton Hugging Face est visible côté navigateur** (variables `VITE_*`). Acceptable pour un
   jeton de lecture gratuit ; à déplacer derrière un proxy serveur avant toute version commerciale.
6. **IDM-VTON est sous licence non commerciale.** À régler avant la vente réelle.

### Prochaines étapes proposées

- [ ] Remplacer les 10 visuels par les photos réelles de la boutique
- [ ] Déployer sur Netlify + QR code pour la cliente
- [ ] Fiche de test guidée (5 essayages, retour de la cliente)
- [ ] Proxy serveur pour masquer le jeton
- [ ] Space privé dédié (ZeroGPU) ou FASHN selon la licence retenue
- [ ] Tableau de bord commerçant (gestion du catalogue sans code)
- [ ] Paiement Mobile Money en ligne

---

## 11. Historique technique

| Étape | Décision |
| --- | --- |
| Base | React + Vite + TypeScript, PWA (installation mobile, hors-ligne) |
| État | `localStorage` — pas de serveur, pas de compte, pas de base de données |
| Visuels | Générés en studio, puis détourés (chroma) pour l'essayage |
| Essayage | IA gratuite (Hugging Face) + repli local systématique |
| Commandes | WhatsApp + Google Sheets (zéro serveur) |
| Style | Design system centralisé, une seule source de vérité pour les couleurs |

---

**Contact boutique** : +229 67 02 18 11 · Cotonou, Bénin
**Licence du code** : MIT · **Licence du modèle IA** : CC BY-NC-SA 4.0 (non commercial)
