# Cyclo'Fix — Espace client

Module d'espace client pour l'atelier de réparation de vélos **Cyclo'Fix** à Belfort. L'application repose sur Node.js, Express, EJS, PostgreSQL (`pg` et `connect-pg-simple`), `bcryptjs` pour le hachage des mots de passe et Swagger UI (`/api-docs`) pour l'outil comptoir.

## Prérequis

- Node.js (v22 ou v24) et npm
- PostgreSQL actif en local

## Configuration et lancement

1. Installer les dépendances : `npm install`
2. Créer le fichier `.env` à partir de `.env.exemple` et renseigner :
   - `PORT` (par défaut `3000`)
   - `NODE_ENV` (`development` en local)
   - `DATABASE_URL` (`postgresql://utilisateur:motdepasse@localhost:5432/cyclofix`)
   - `SESSION_SECRET` (chaîne longue et aléatoire)
   - `CLE_COMPTOIR` (clé secrète de l'outil comptoir)
3. Initialiser la base de données et insérer les comptes de test : `npm run db:init`
4. Démarrer le serveur : `npm start`
5. Ouvrir `http://localhost:3000` dans le navigateur (et `http://localhost:3000/api-docs` pour la documentation Swagger).

## Comptes de test

| Email | Mot de passe |
| --- | --- |
| `alice.dupont@exemple.fr` | `VeloBelfort2026` |
| `marc.moreau@exemple.fr` | `ChaineGraisse99` |

## Structure du projet

- `serveur.js` / `app.js` : point d'entrée, configuration Express, sessions PostgreSQL et middlewares
- `routes/` : routes comptes, espace client et API comptoir
- `controllers/` : logique HTTP et rendu des vues
- `services/` : requêtes SQL et gestion des mots de passe (`bcryptjs`)
- `middlewares/` : authentification, journalisation et gestion des erreurs
- `views/` : gabarits EJS (`partials/entete.ejs`, `partials/pied.ejs`, pages client)
- `docs/swagger.js` : spécification OpenAPI exposée sur `/api-docs`
- `scripts/initialiser-db.js` : création des tables et insertion des comptes de test

## Vérifier que les comptes existent

En ligne de commande (en remplaçant `<utilisateur>` et `<base>` par tes valeurs locales) : `psql "postgresql://<utilisateur>@localhost:5432/<base>" -c "SELECT id, prenom, nom, email, cree_le FROM clients ORDER BY id;"`

Ou via le navigateur en te connectant sur `http://localhost:3000/connexion` avec l'un des deux comptes de test ci-dessus.