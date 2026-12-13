# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Femmes actives de Cotonou (Bénin), environ 20–45 ans. Elles achètent pour des sorties, des mariages, des cérémonies et le bureau. Elles découvrent et commandent surtout depuis leur téléphone, souvent à partir d'un lien partagé sur WhatsApp, et finalisent la commande en conversation avec la boutique.

Second public, décisif à court terme : la propriétaire de la boutique, à qui l'app est proposée (présentation commerciale). L'app doit la convaincre au premier coup d'œil : « super stylée », et l'essayage réaliste en est l'argument central.

## Product Purpose

OlaShop est la boutique en ligne (PWA installable) d'une enseigne de mode de Cotonou : vêtements, ensembles, sacs, chaussures et accessoires. L'app doit permettre de parcourir la collection, d'essayer une pièce sur soi et de commander sans friction. Une commande aboutit en général par WhatsApp, Mobile Money ou paiement à la livraison.

Une visite réussie : la cliente trouve une pièce, se voit la porter (Miroir Magique), puis envoie sa commande ou contacte la boutique en quelques gestes.

## Positioning

Une boutique locale avec un service de conseil personnel : livraison à Cotonou, commande par conversation WhatsApp avec la boutique, et un essayage virtuel par IA (photo en pied ou simple selfie) qu'aucune boutique voisine n'offre.

## Operating Context

- Usage téléphone d'abord (environ 95 %) ; l'affichage ordinateur doit simplement être propre.
- Réseau mobile parfois lent : les pages doivent rester légères.
- Commande : WhatsApp (+229 67 02 18 11), Mobile Money géré à la main, ou paiement à la livraison. Livraison à Cotonou (1 500 F, offerte dès 40 000 F).
- Prix en francs CFA (« F »).
- Langue : français.

## Capabilities and Constraints

- Catalogue (10 pièces, 5 catégories), recherche et filtres, fiche produit, favoris, panier, commande, confirmation avec suivi, profil.
- Miroir Magique : essayage IA généré côté serveur (`/api/tryon`, modèles Gemini image), en mode « photo en pied » ou « selfie ». La génération d'images n'a pas de quota gratuit chez Google : il faut activer la facturation.
- Styliste Ola : moteur local qui compose des tenues.
- Stack existante : React 19, Vite, PWA, React Router ; déploiement visé sur Vercel.

## Brand Commitments

- Le logo actuel (couronne, monogramme « OS » doré, « Ola » en or et « Shop » en rose) est conservé.
- Le design d'origine noir et or (celui en ligne sur olashop.netlify.app) est la référence validée : grande photo, luxe sombre, accents or et rose. On le corrige (lisibilité, contraste, contenus vrais) sans le remplacer.
- Accroche existante : « La mode qui vous couronne ».

## Evidence on Hand

- La boutique dispose de vrais avis de clientes, de vraies photos des articles et de photos portées. Aucun de ces éléments n'est encore dans le dépôt : ils seront fournis plus tard.
- Les visuels actuels du dépôt (`public/img/*`) sont générés par IA : ce sont des visuels provisoires.
- Les notes et nombres d'avis du catalogue (`rating`, `reviews`) sont inventés. Il ne faut pas les afficher comme réels tant que de vrais avis n'y sont pas branchés.
- `public/img/p-pochette.jpg` est référencé mais manquant.

## Product Principles

1. Commander doit rester à deux gestes : chaque écran mène vers WhatsApp ou le panier sans détour.
2. Ne rien inventer : pas de faux avis, de faux chiffres ni de fausse rareté.
3. Le Miroir Magique est le signe distinctif : il doit être crédible et honnête sur ce qu'il fait (« image générée par IA »).
4. Léger avant tout : pensé pour un téléphone moyen sur réseau mobile.

## Accessibility & Inclusion

Le texte doit être lisible au soleil sur un téléphone moyen : contraste suffisant, taille de base d'au moins 14 px et zoom autorisé.
