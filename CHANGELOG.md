# Journal des modifications

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/)

---

## [1.0.0] — 2026-12-13

Première version complète, prête pour la validation par la cliente.

### Ajouté

- **Application mobile-first (PWA)** : React + Vite + TypeScript, installable, hors-ligne
- **Catalogue** : 10 pièces, 5 catégories, recherche, filtres budget/promos, 4 tris
- **Fiche produit** : couleurs, tailles, stock, avis, pièces similaires, commande WhatsApp
- **Miroir Magique** (essayage virtuel) :
  - moteur IA gratuit via Hugging Face (IDM-VTON), HTTP direct, progression en temps réel
  - second Space de secours, abandon propre à 150 s
  - rendu local de secours (canvas) toujours disponible
  - détection de silhouette MediaPipe + heuristique de repli
  - réglages live (taille, position, inclinaison, lumière, fusion)
  - export JPG et partage natif
- **Styliste Ola** : composition de tenues selon occasion, budget et style
- **Panier** persistant, livraison offerte dès 40 000 F
- **Commande** : WhatsApp / Mobile Money / espèces, journal Google Sheets optionnel
- **Confirmation** animée avec timeline de livraison
- **Profil** : historique, favoris, avantages, réinitialisation de la démo
- **Design system** centralisé : noir profond, or métallique, rose impérial
- **Configuration par mode** : `lancement` (100 % gratuit) / `complet`
- **Détourage des 10 pièces** en PNG transparents pour l'incrustation

### Corrigé

- **Barre de navigation** qui décollait du bas : elle est désormais rendue hors du conteneur
  animé, `position: fixed` sans `transform`, hauteur réservée par page
- **Cadrage de l'essayage** : une photo verticale était écrasée dans un carré
- **Ancrage de la pièce** : les points de silhouette n'étaient pas convertis dans le repère
  de l'image recadrée (la pièce se posait sur le visage)
- **Détourage produit** : le fond studio apparaissait dans l'essayage → visuels régénérés
  sur fond chroma et détourés
- **Signature de l'API IDM-VTON** : paramètres erronés (`dict`, `garm_img`…), remplacés par
  la signature réelle relevée dans le code source du Space
- **Fondus canvas** : le masque effaçait tout le calque (opération sur la surface entière)

### Modifié

- Le rendu local ne redimensionne plus le vêtement par bandes (déformait la pièce)
- Le journal des commandes est isolé dans `src/lib/orders.ts`
- Documentation : README complet, guide de déploiement, état du projet

### Sécurité

- `.env` exclu du dépôt (vérifié avec `git check-ignore`)
- Jeton Hugging Face à révoquer : il a été transmis dans une conversation
- Le jeton reste visible côté navigateur (variables `VITE_*`) — proxy à prévoir avant vente

### Connu / à faire

- Valider l'essayage IA sur un téléphone réel
- Remplacer les visuels de démonstration par les photos de la boutique
- Licence commerciale du modèle IDM-VTON (actuellement CC BY-NC-SA, non commercial)
- Guide de prise de vue dans le Miroir
