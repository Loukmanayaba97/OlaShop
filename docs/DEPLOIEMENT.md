# OlaShop — Guide de déploiement gratuit

Objectif : mettre l'application en ligne, sur une adresse gratuite, accessible depuis
n'importe quel téléphone, en moins de dix minutes.

---

## 1. Netlify (recommandé)

### Étape 1 — Importer le projet

1. Aller sur **app.netlify.com** et se connecter avec GitHub
2. **Add new site** → **Import an existing project** → **GitHub**
3. Choisir le dépôt **`Loukmanayaba97/OlaShop`**
4. Branche à déployer : **`main`** (après fusion de la Pull Request #1)

Les réglages sont détectés depuis `netlify.toml` :

```
Commande de build : npm run build
Dossier publié    : dist
```

### Étape 2 — Variables d'environnement

`.env` n'est pas dans le dépôt (c'est volontaire). Il faut recopier les variables
dans Netlify :

**Site configuration → Environment variables → Add a variable**

| Clé | Valeur | Obligatoire |
| --- | --- | --- |
| `VITE_MODE` | `lancement` | recommandé |
| `VITE_TRYON_PROVIDER` | `hf-space` | recommandé |
| `VITE_HF_TOKEN` | `hf_...` (jeton Hugging Face gratuit) | recommandé |
| `VITE_ORDERS_WEBHOOK` | URL Apps Script | facultatif |
| `VITE_CF_ANALYTICS` | jeton Cloudflare | facultatif |

> Sans ces variables, le site fonctionne quand même : l'essayage passe simplement en
> mode local (sans IA).

### Étape 3 — Déployer

**Deploy site**. Le premier build prend environ une minute.
L'adresse ressemble à `https://olashop-bj.netlify.app` (renommable dans *Domain settings*).

### Étape 4 — Vérifier

| Test | Attendu |
| --- | --- |
| Ouvrir le lien sur téléphone | page d'accueil, thème noir/or/rose |
| « Ajouter à l'écran d'accueil » | l'application s'installe, s'ouvre en plein écran |
| Mode avion puis ouvrir | l'application se lance quand même |
| Miroir → photo en pied → Générer | badge « Rendu IA » ou « Rendu local » |
| Panier → Commander | message WhatsApp pré-rempli |

---

## 2. Alternative Vercel

1. **vercel.com** → **Add New** → **Project** → importer `OlaShop`
2. Framework : Vite · Build : `npm run build` · Output : `dist`
3. **Settings → Environment Variables** : mêmes variables que ci-dessus
4. Deploy

---

## 3. Alternative Cloudflare Pages

1. **dash.cloudflare.com** → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**
2. Build : `npm run build` · Output : `dist`
3. Variables d'environnement : mêmes clés
4. Save and Deploy

---

## 4. Mettre à jour le site après une modification

Si le site est relié à GitHub : **chaque push redéploie automatiquement**.
Sinon, glisser-déposer le dossier `dist` (obtenu par `npm run build`) sur Netlify.

---

## 5. Nom de domaine (plus tard)

| Option | Prix | Où |
| --- | --- | --- |
| `olashop.netlify.app` | gratuit | offert par Netlify |
| `olashop.bj` | ~15 000 F/an | registrar agréé Bénin |
| `olashop.com` | ~10 000 F/an | Namecheap, OVH… |

Une fois le domaine acheté : **Domain settings → Add custom domain** dans Netlify,
puis suivre les instructions DNS.

---

## 6. En cas de problème

| Symptôme | Cause probable | Solution |
| --- | --- | --- |
| Page blanche | build échoué | voir les logs de build ; lancer `npm run build` en local |
| Essayage toujours « local » | variables absentes | ajouter les variables puis **redéployer** |
| Le site affiche une ancienne version | cache du service worker | vider le cache ou réinstaller l'app |
| WhatsApp ne s'ouvre pas | bloqueur de fenêtres | ouvrir le lien dans un nouvel onglet |
