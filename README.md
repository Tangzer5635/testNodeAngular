# Boutique de vêtements — API Node.js / Express / Prisma / PostgreSQL

API REST simple : **routes → controllers → services → Prisma**, authentification JWT.

```
back/
├── index.js                      démarre le serveur + la vérification des jetons toutes les 10 min
├── prisma/schema.prisma          les modèles (= les tables)
├── prisma/seed.js                remet le catalogue à zéro (5 catégories × 15 vêtements, données dans prisma/catalogue.js)
├── scripts/creer-admin.js        crée (ou repasse en admin) un compte
└── src/
    ├── app.js                    Express
    ├── routes.js                 toutes les routes
    ├── controllers/              lisent la requête, renvoient la réponse
    ├── services/                 logique + accès à la base avec Prisma
    ├── middlewares/
    │   ├── auth.js               verifierToken (JWT + session active) et estAdmin
    │   ├── jetonsInactifs.js     toutes les 10 min, tue les jetons inactifs depuis 10 min
    │   └── erreurs.js            404 et erreurs en JSON
    └── HttpError.js              new HttpError(404, 'message')
```

## Comment marchent les jetons

1. Au login, une ligne est créée dans la table `sessions` et son id est mis dans le JWT (`jti`).
2. `verifierToken` vérifie la signature du JWT, puis que la session existe encore, et met à jour `derniereActivite`.
3. Toutes les 10 minutes, `jetonsInactifs.js` supprime les sessions sans activité depuis 10 minutes :
   le jeton correspondant est refusé (401) à la requête suivante.
4. `POST /api/auth/logout` supprime la session tout de suite. Le JWT expire de toute façon au bout de `JWT_EXPIRES_IN` (2 h).

## Lancer avec Docker

```bash
cp .env.example .env                                   # choisir POSTGRES_PASSWORD et JWT_SECRET
docker compose up -d --build                           # API sur http://localhost:3000
docker compose exec back node prisma/seed.js           # catalogue de départ (efface les vêtements existants)
docker compose exec back node scripts/creer-admin.js admin@boutique.fr MonMotDePasse
```

Les tables sont créées au démarrage du back par `prisma db push` à partir de `schema.prisma`.

## Lancer en développement

```bash
docker compose up -d db                 # seulement la base (port 5433)
cd back
cp .env.example .env                    # DB_PASSWORD = POSTGRES_PASSWORD, et un JWT_SECRET
npm install                             # génère aussi le client Prisma
npm run db:push                         # crée / met à jour les tables
npm run seed
npm run creer-admin -- admin@boutique.fr MonMotDePasse
npm run dev
```

Après une modification de `schema.prisma` : `npm run db:push` (et `npx prisma generate` si besoin).
`npm run studio` ouvre une interface web pour voir les données.

Générer un `JWT_SECRET` : `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

## API

Jeton : en-tête `Authorization: Bearer <jeton>`.

| Méthode | URL | Body | Jeton |
|---|---|---|---|
| POST | `/api/auth/inscription` | `{ nom, email, motDePasse }` → `{ token }` | non |
| POST | `/api/auth/login` | `{ email, motDePasse }` → `{ token }` | non |
| POST | `/api/auth/logout` | | oui |
| GET | `/api/categories` | | non |
| GET | `/api/vetements?recherche=&categorie=&limit=12&offset=0` | → `{ vetements, total, limit, offset }` (limit max 50) | non |
| GET | `/api/vetements/:id` | | non |
| POST | `/api/vetements` | `{ nom, description, prix, image, categorie, tailles: [{ taille, stock }] }` | admin |
| PUT | `/api/vetements/:id` | idem | admin |
| DELETE | `/api/vetements/:id` | | admin |
| POST | `/api/commandes` | `{ adresse, lignes: [{ vetementId, taille, quantite }] }` | oui |
| GET | `/api/commandes/miennes` | | oui |
| GET | `/api/commandes` | | admin |
| PATCH | `/api/commandes/:id` | `{ statut: "expediee" }` ou `"annulee"` (annuler remet en stock) | admin |

Images : `GET /images/<fichier>` (dossier `back/public/images`).

Erreurs en JSON `{ message }` : 400, 401, 403, 404, 409 (stock insuffisant, email déjà pris), 500.
