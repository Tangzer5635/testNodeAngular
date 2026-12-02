// Outils communs aux tests : faux Prisma (pas besoin de base de données), serveur, jetons.
import { mock, before, after } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import jwt from 'jsonwebtoken';

process.env.JWT_SECRET = 'secret-de-test';
process.env.IMAGES_DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'images-test-'));

export const SESSION = 'session-test';

// Chaque méthode est un mock.fn : on peut changer ce qu'elle renvoie et vérifier comment elle a été appelée
const fauxModeles = () => ({
  session: {
    create: mock.fn(async () => ({ id: SESSION })),
    updateMany: mock.fn(async () => ({ count: 1 })), // par défaut la session est active
    deleteMany: mock.fn(async () => ({ count: 1 })),
  },
  utilisateur: {
    findUnique: mock.fn(async () => null),
    findMany: mock.fn(async () => []),
    count: mock.fn(async () => 0),
    create: mock.fn(async ({ data }) => ({ id: 2, role: 'client', ...data })),
    update: mock.fn(async ({ where, data }) => ({ id: where.id, ...data })),
    delete: mock.fn(async () => ({})),
  },
  categorie: { findMany: mock.fn(async () => []) },
  vetement: {
    findMany: mock.fn(async () => []),
    count: mock.fn(async () => 0),
    findUnique: mock.fn(async () => null),
    create: mock.fn(async ({ data }) => ({ id: 1, ...data })),
    update: mock.fn(async ({ data }) => ({ id: 1, ...data })),
    delete: mock.fn(async () => ({})),
  },
  stock: { updateMany: mock.fn(async () => ({ count: 1 })) },
  commande: {
    create: mock.fn(async ({ data }) => ({ id: 1, ...data })),
    findMany: mock.fn(async () => []),
    findUnique: mock.fn(async () => null),
    update: mock.fn(async ({ data }) => ({ id: 1, ...data })),
  },
});

export const prisma = {
  ...fauxModeles(),
  // $transaction([requête, requête]) ou $transaction(async (tx) => ...)
  $transaction: async (arg) => (typeof arg === 'function' ? arg(prisma) : Promise.all(arg)),
};

// Remet tous les faux à leur comportement par défaut (à appeler dans beforeEach)
export const reinitialiser = () => Object.assign(prisma, fauxModeles());

mock.module(new URL('../src/config/prisma.js', import.meta.url).href, { defaultExport: prisma });

const { default: app } = await import('../src/app.js');

// Lance l'API sur un port libre pour la durée du fichier de test
let serveur;
let url;
before(() => {
  serveur = app.listen(0);
  url = `http://localhost:${serveur.address().port}`;
});
after(() => {
  serveur.closeAllConnections();
  serveur.close();
});

// Jeton valide pour un rôle donné, rattaché à la session SESSION
export const jetonDe = (role, sub = 1) =>
  jwt.sign({ sub, email: `${role}@test.fr`, nom: role, role }, process.env.JWT_SECRET, { expiresIn: '1h', jwtid: SESSION });

// Envoie une requête à l'API et renvoie { status, corps }
export const appeler = async (methode, chemin, { jeton, json, formulaire } = {}) => {
  const headers = {};
  let body;
  if (jeton) headers.Authorization = `Bearer ${jeton}`;
  if (json !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(json);
  }
  if (formulaire) body = formulaire;

  const reponse = await fetch(`${url}${chemin}`, { method: methode, headers, body });
  const texte = await reponse.text();
  return { status: reponse.status, corps: texte ? JSON.parse(texte) : null };
};
