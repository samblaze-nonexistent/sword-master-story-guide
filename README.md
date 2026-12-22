# LunaArchive

Guide de *Sword Master Story* : un site public (front-end), une API et un panneau d'administration.

Le back et le front tournent dans **un seul serveur Node.js** (Express) : le serveur expose l'API sous `/api` et sert aussi les pages du dossier `public/`. Il n'y a donc qu'une seule commande à lancer.

## Prérequis

- **Node.js 22.13 ou plus récent** (la base de données utilise le module intégré `node:sqlite`, il n'y a rien d'autre à installer)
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
| `DB_PATH` | `data/lunaarchive.db` | Chemin de la base SQLite |
| `UPLOADS_DIR` | `data/uploads` | Dossier des images envoyées depuis l'admin |
| `NODE_ENV` | — | Mettre `production` en hébergement (cookies de session sécurisés) |
| `TRUST_PROXY` | — | Mettre `1` derrière un reverse proxy (IP réelle pour la limite de tentatives de connexion) |
| `ADMIN_USERNAME` / `ADMIN_PASSWORD` | — | Si les deux sont définies, crée ce compte admin au démarrage s'il n'existe pas encore (un compte existant n'est jamais modifié) |

## Déploiement sur Railway

1. Sur [railway.com](https://railway.com) : **New Project → Deploy from GitHub repo** → choisir le dépôt. Railway détecte Node.js et lance `npm start` (voir `railway.json`).
2. Dans le service : **clic droit → Attach Volume**, point de montage **`/data`**. C'est indispensable : sans volume, la base et les images uploadées sont effacées à chaque déploiement.
3. Onglet **Variables** :

   | Variable | Valeur |
   | --- | --- |
   | `NODE_ENV` | `production` |
   | `TRUST_PROXY` | `1` |
   | `DB_PATH` | `/data/lunaarchive.db` |
   | `UPLOADS_DIR` | `/data/uploads` |
   | `ADMIN_USERNAME` | ton nom d'admin |
   | `ADMIN_PASSWORD` | un mot de passe solide (10 caractères min.) |

4. Onglet **Settings → Networking → Generate Domain** pour obtenir l'adresse publique (ou ajouter son propre nom de domaine).
5. Après le premier démarrage (log `Admin "…" created`), on peut supprimer `ADMIN_PASSWORD` des variables : le compte reste dans la base.

Ensuite, chaque `git push` sur `main` redéploie automatiquement le site. Les contenus modifiés depuis l'admin en ligne restent dans le volume : ils ne sont **pas** écrasés par `initial-data.json`, qui ne sert qu'à remplir une base vide.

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
  db.js          Base de données SQLite
  auth.js        Connexion et sessions admin
  admin.js       API d'administration
  uploads.js     Envoi et service des images
  dataScripts.js Génère les fichiers js/data.js, js/weaponsData.js, js/packGuideData.js depuis la base
  seed/          Données initiales
  scripts/       Scripts utilitaires (create-admin, extract-legacy)
data/            Base de données et uploads (créé automatiquement, non versionné)
```
