# LunaArchive

Guide de *Sword Master Story* : un site public (front-end), une API et un panneau d'administration.

Le back et le front tournent dans **un seul serveur Node.js** (Express) : le serveur expose l'API sous `/api` et sert aussi les pages du dossier `public/`. Il n'y a donc qu'une seule commande à lancer.

## Prérequis

- **Node.js 22** et une base **Postgres** (`DATABASE_URL`, par exemple Supabase)
- npm

Pour vérifier la version : `node -v`

## Installation

```bash
npm install
```

## Lancer le projet

### En développement (redémarrage automatique à chaque modification du serveur)

```bash
npm run dev
```

### En mode normal

```bash
npm start
```

Ensuite, ouvrir **http://localhost:3000** :

| URL | Contenu |
| --- | --- |
| http://localhost:3000 | Site public (front-end) |
| http://localhost:3000/admin | Panneau d'administration |
| http://localhost:3000/api/health | Vérifier que l'API répond |

Au premier lancement, si la base est vide, elle est créée dans `data/lunaarchive.db` et remplie automatiquement avec les données de `server/seed/initial-data.json`.

> Les fichiers HTML/CSS/JS du front (`public/`) sont servis tels quels : après une modification, il suffit de recharger la page dans le navigateur. Seules les modifications dans `server/` demandent un redémarrage (automatique avec `npm run dev`).

## Créer un compte administrateur

Le panneau d'administration demande un compte. Pour en créer un (ou réinitialiser son mot de passe) :

```bash
npm run create-admin -- <nom_utilisateur>
```

Le mot de passe (10 caractères minimum) est demandé dans le terminal. Pour l'automatisation, il peut aussi être passé via la variable d'environnement `ADMIN_PASSWORD`.

## Autres commandes

| Commande | Rôle |
| --- | --- |
| `npm run seed -- --force` | Réimporte les données de `server/seed/initial-data.json` (écrase les éléments existants) |
| `npm run extract` | Script ponctuel : régénère `initial-data.json` à partir des anciens fichiers JS (`server/seed/legacy/`) |

## Variables d'environnement (facultatives)

| Variable | Défaut | Rôle |
| --- | --- | --- |
| `PORT` | `3000` | Port du serveur |
| `DATABASE_URL` | — | Base Postgres (obligatoire) |
| `UPLOADS_DIR` | `data/uploads` | Dossier des images envoyées depuis l'admin |
| `NODE_ENV` | — | Mettre `production` en hébergement (cookies de session sécurisés) |
| `TRUST_PROXY` | — | Mettre `1` derrière un reverse proxy (IP réelle pour la limite de tentatives de connexion) |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | — | Si les deux sont définies, crée ce compte admin au démarrage s'il n'existe pas encore (un compte existant n'est jamais modifié) |

## Déploiement sur Render + Supabase

1. Supabase : créer un projet, puis **Connect > Session pooler** pour copier l'URL de la base (pas la connexion directe, qui exige IPv6).
2. Render : **New > Web Service**, choisir le dépôt. Build : `npm install`. Start : `npm start`. Instance : Free.
3. Variables d'environnement :

   | Variable | Valeur |
   | --- | --- |
   | `DATABASE_URL` | URL Session pooler avec le mot de passe de la base |
   | `SUPABASE_URL` | URL du projet (`https://xxxx.supabase.co`) |
   | `SUPABASE_SECRET_KEY` | clé secrète (ne jamais la publier) |
   | `NODE_ENV` | `production` |
   | `TRUST_PROXY` | `1` |
   | `ADMIN_USERNAME` / `ADMIN_PASSWORD` | premier compte admin (10 caractères min.) |

Les tables et le dossier d'images (bucket `uploads`) sont créés au premier démarrage.

Exemple pour changer le port :

```bash
# bash / macOS / Linux
PORT=8080 npm start
```

```powershell
# PowerShell (Windows)
$env:PORT = 8080; npm start
```

## Structure du projet

```
public/          Front-end (pages HTML, CSS, JS, images)
  admin/         Panneau d'administration
server/          Back-end
  index.js       Point d'entrée (API + service du front)
  db.js          Base de données Postgres
  auth.js        Connexion et sessions admin
  admin.js       API d'administration
  uploads.js     Envoi et service des images
  dataScripts.js Génère les fichiers js/data.js, js/weaponsData.js, js/packGuideData.js depuis la base
  seed/          Données initiales
  scripts/       Scripts utilitaires (create-admin, extract-legacy)
data/            Base de données et uploads (créé automatiquement, non versionné)
```
