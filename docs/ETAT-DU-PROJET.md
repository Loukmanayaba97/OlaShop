# OlaShop — État du projet

Document de suivi, à jour au 13 décembre 2026.
Branche : `arena/a77e1fde-olashop` · Pull request : #1

---

## 1. En une phrase

Application de vente en ligne **mobile-first installable**, avec **essayage virtuel par IA
gratuit**, **styliste automatique**, **commande par WhatsApp** et **coût de fonctionnement nul**.

---

## 2. Ce qui fonctionne aujourd'hui

| Module | État | Preuve |
| --- | --- | --- |
| Catalogue (10 pièces, 5 catégories) | ✅ | `npm run build`, rendu vérifié |
| Recherche, filtres, tris | ✅ | page Boutique |
| Fiche produit (couleurs, tailles, avis) | ✅ | page Produit |
| Panier persistant | ✅ | `localStorage` |
| Favoris | ✅ | page Favoris |
| Checkout WhatsApp / MoMo / cash | ✅ | page Commande |
| Confirmation + timeline | ✅ | page Confirmation |
| Historique de commandes | ✅ | page Profil |
| Styliste (composition de tenues) | ✅ | page Styliste |
| **Essayage IA (Hugging Face)** | ⚠️ codé, **non validé sur appareil réel** | `src/lib/aiTryOn.ts` |
| **Rendu local (secours)** | ✅ vérifié visuellement | `src/lib/tryon.ts` |
| Détourage des 10 pièces | ✅ vérifié visuellement | `public/img/cut/*.png` |
| PWA (installation, hors-ligne) | ✅ | manifeste + service worker |
| Barre de navigation fixe | ✅ | corrigé (2 itérations) |

**Légende** : ✅ terminé et vérifié · ⚠️ terminé mais à valider · ❌ à faire

---

## 3. Décisions prises

| Sujet | Décision | Raison |
| --- | --- | --- |
| Techno | PWA React/Vite | Installation mobile sans store, aperçu immédiat, portage natif possible |
| Backend | Aucun (localStorage) | Zéro coût, zéro maintenance, données chez la cliente |
| Essayage | IA gratuite + repli local | Qualité IA quand disponible, jamais de blocage |
| Visuels | Fond chroma + détourage produit | Fiabilité de l'incrustation |
| Commande | WhatsApp + Google Sheets | Aucun frais, habitude locale |
| Paiement en ligne | Reporté | Nécessite un compte marchand |
| Mode | `lancement` | Validation de la cliente avant tout engagement financier |

---

## 4. Le point le plus sensible : l'essayage IA

### Fonctionnel côté code

- Appel HTTP direct au Space `yisol/IDM-VTON`, avec la **signature exacte** relevée dans son
  code source (`app.py`) : `[imageEditor, garmentImage, prompt, autoMask, autoCrop, denoise, seed]`
- Upload des images, création du job, lecture du flux de progression
- Second Space de secours automatique
- Abandon propre après 150 s
- Repli immédiat sur le rendu local dans tous les cas d'échec

### Ce qui reste à valider (impossible depuis l'environnement de développement)

| Point | Comment le vérifier | Qui |
| --- | --- | --- |
| Le Space répond depuis un navigateur mobile | lancer un essai réel sur téléphone | à faire |
| Temps de réponse réel | chronométrer le rendu | à faire |
| Quota effectif avec le jeton fourni | enchaîner plusieurs essais | à faire |
| Qualité du drapé sur une vraie photo | comparer IA vs local | à faire |

**Si l'IA ne répond pas** : basculer `VITE_TRYON_PROVIDER=local`. L'application reste
parfaitement utilisable, avec un rendu plus modeste.

---

## 5. Coûts

| Poste | Aujourd'hui | Si la cliente valide |
| --- | --- | --- |
| Hébergement | 0 F | 0 F |
| IA d'essayage | 0 F (quota partagé) | 30–90 F / essai ou licence |
| Styliste | 0 F | 0 F (palier gratuit LLM) |
| Commandes | 0 F | 0 F |
| Nom de domaine | 0 F | ~15 000 F / an |
| **Total mensuel** | **0 F** | à arbitrer |

---

## 6. Risques identifiés

| Risque | Impact | Parade |
| --- | --- | --- |
| Jeton Hugging Face publié en conversation | consommation du quota | à révoquer et régénérer |
| Quota IA épuisé aux heures de pointe | rendu IA indisponible | repli local automatique |
| Space public modifié ou arrêté | IA indisponible | second Space + repli local |
| Licence non commerciale d'IDM-VTON | blocage juridique à la vente | licence à obtenir ou service commercial |
| Photos clientes de mauvaise qualité | rendu peu convaincant | guide de prise de vue à ajouter |
| `.env` oublié lors du déploiement | IA inactive en production | documenté dans le README |

---

## 7. Prochaines actions, par ordre de priorité

1. **Tester l'essayage sur un téléphone réel** et rapporter le résultat
2. Remplacer les visuels de démonstration par les photos de la boutique
3. Déployer sur Netlify et envoyer le lien (QR code) à la cliente
4. Préparer une fiche de test guidée (5 essayages, retours)
5. Ajouter un guide de prise de vue dans le Miroir
6. Décider du fournisseur IA définitif (gratuit vs payant) selon la validation
7. Déplacer le jeton derrière un proxy avant toute mise en vente

---

## 8. Fichiers critiques

| Fichier | Pourquoi il est critique |
| --- | --- |
| `src/lib/aiTryOn.ts` | intégration IA ; toute erreur ici casse l'essayage |
| `src/lib/tryon.ts` | rendu de secours ; garantit une image dans tous les cas |
| `src/App.tsx` | la barre de navigation doit rester hors du conteneur animé |
| `src/data/products.ts` | source unique du catalogue et des infos boutique |
| `src/lib/config.ts` | bascule gratuit ↔ payant |
| `public/img/cut/*.png` | qualité de l'incrustation |
