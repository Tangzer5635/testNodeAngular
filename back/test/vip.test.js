import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { prisma, reinitialiser, appeler, jetonDe, SESSION } from './outils.js';

beforeEach(reinitialiser);

const articleVip = { id: 80, nom: 'Manteau Diplomate', prix: '399.99', categorie: { nom: 'vip' }, stocks: [] };
const whereDuFindMany = () => prisma.vetement.findMany.mock.calls[0].arguments[0].where;

test('un visiteur qui demande la collection VIP : 403', async () => {
  const { status } = await appeler('GET', '/api/vetements?categorie=vip');
  assert.equal(status, 403);
});

test('un client qui demande la collection VIP : 403', async () => {
  const { status } = await appeler('GET', '/api/vetements?categorie=vip', { jeton: jetonDe('client') });
  assert.equal(status, 403);
});

test('le catalogue d’un client exclut les articles VIP', async () => {
  const { status } = await appeler('GET', '/api/vetements', { jeton: jetonDe('client') });
  assert.equal(status, 200);
  assert.deepEqual(whereDuFindMany().categorie, { nom: { not: 'vip' } });
});

test('un VIP voit sa collection', async () => {
  const { status } = await appeler('GET', '/api/vetements?categorie=vip', { jeton: jetonDe('vip') });
  assert.equal(status, 200);
  assert.deepEqual(whereDuFindMany().categorie, { nom: 'vip' });
});

test('le gestionnaire voit tout, VIP compris', async () => {
  await appeler('GET', '/api/vetements', { jeton: jetonDe('gestionnaire') });
  assert.equal(whereDuFindMany().categorie, undefined);
});

test('la fiche d’un article VIP : 404 pour un client, 200 pour un VIP', async () => {
  prisma.vetement.findUnique.mock.mockImplementation(async () => articleVip);

  const client = await appeler('GET', '/api/vetements/80', { jeton: jetonDe('client') });
  assert.equal(client.status, 404);

  const vip = await appeler('GET', '/api/vetements/80', { jeton: jetonDe('vip') });
  assert.equal(vip.status, 200);
});

test('la catégorie VIP est cachée de la liste des catégories, sauf pour le gestionnaire', async () => {
  await appeler('GET', '/api/categories', { jeton: jetonDe('vip') });
  assert.deepEqual(prisma.categorie.findMany.mock.calls[0].arguments[0].where, { nom: { not: 'vip' } });

  await appeler('GET', '/api/categories', { jeton: jetonDe('gestionnaire') });
  assert.deepEqual(prisma.categorie.findMany.mock.calls[1].arguments[0].where, {});
});

test('un client ne peut pas commander un article VIP : 403', async () => {
  prisma.vetement.findUnique.mock.mockImplementation(async () => articleVip);
  const { status, corps } = await appeler('POST', '/api/commandes', {
    jeton: jetonDe('client'),
    json: { adresse: '12 rue des Lilas', lignes: [{ vetementId: 80, taille: 'M', quantite: 1 }] },
  });
  assert.equal(status, 403);
  assert.match(corps.message, /VIP/);
  assert.equal(prisma.commande.create.mock.callCount(), 0);
});

test('un VIP peut commander un article VIP', async () => {
  prisma.vetement.findUnique.mock.mockImplementation(async () => articleVip);
  const { status } = await appeler('POST', '/api/commandes', {
    jeton: jetonDe('vip'),
    json: { adresse: '12 rue des Lilas', lignes: [{ vetementId: 80, taille: 'M', quantite: 1 }] },
  });
  assert.equal(status, 201);
});

test('un jeton expiré sur le catalogue : affiché quand même en visiteur', async () => {
  const expire = jwt.sign({ sub: 1, role: 'vip', exp: Math.floor(Date.now() / 1000) - 60 }, process.env.JWT_SECRET, { jwtid: SESSION });
  const { status } = await appeler('GET', '/api/vetements', { jeton: expire });
  assert.equal(status, 200);
  // traité comme un visiteur : les articles VIP sont exclus
  assert.deepEqual(whereDuFindMany().categorie, { nom: { not: 'vip' } });
});
