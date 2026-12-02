import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { prisma, reinitialiser, appeler, jetonDe } from './outils.js';

beforeEach(() => {
  reinitialiser();
  prisma.vetement.findUnique.mock.mockImplementation(async ({ where }) => ({ id: where.id, nom: 'Hoodie noir', prix: '49.99' }));
});

const commande = (lignes) => appeler('POST', '/api/commandes', { jeton: jetonDe('client', 7), json: { adresse: '12 rue des Lilas', lignes } });

test('commander sans être connecté : 401', async () => {
  const { status } = await appeler('POST', '/api/commandes', { json: { adresse: 'x', lignes: [] } });
  assert.equal(status, 401);
});

test('commande sans lignes : 400', async () => {
  const { status } = await commande([]);
  assert.equal(status, 400);
});

test('quantité négative refusée sans toucher au stock', async () => {
  const { status } = await commande([{ vetementId: 1, taille: 'M', quantite: -5 }]);
  assert.equal(status, 400);
  assert.equal(prisma.stock.updateMany.mock.callCount(), 0);
});

test('stock insuffisant : 409 avec le nom du vêtement', async () => {
  prisma.stock.updateMany.mock.mockImplementation(async () => ({ count: 0 }));
  const { status, corps } = await commande([{ vetementId: 1, taille: 'M', quantite: 3 }]);
  assert.equal(status, 409);
  assert.match(corps.message, /Hoodie noir/);
  assert.equal(prisma.commande.create.mock.callCount(), 0);
});

test('commande réussie : stock décrémenté et total calculé côté serveur', async () => {
  const { status } = await commande([{ vetementId: 1, taille: 'M', quantite: 2 }]);
  assert.equal(status, 201);

  const majStock = prisma.stock.updateMany.mock.calls[0].arguments[0];
  assert.deepEqual(majStock.where, { vetementId: 1, taille: 'M', quantite: { gte: 2 } });
  assert.deepEqual(majStock.data, { quantite: { decrement: 2 } });

  const { data } = prisma.commande.create.mock.calls[0].arguments[0];
  assert.equal(data.utilisateurId, 7);
  assert.equal(data.total, 99.98);
});

test('statut inconnu : 400', async () => {
  const { status } = await appeler('PATCH', '/api/commandes/1', { jeton: jetonDe('gestionnaire'), json: { statut: 'perdue' } });
  assert.equal(status, 400);
});

test("annuler une commande remet les articles en stock", async () => {
  prisma.commande.findUnique.mock.mockImplementation(async () => ({
    id: 1,
    statut: 'en_attente',
    lignes: [{ vetementId: 3, taille: 'L', quantite: 2 }],
  }));
  const { status } = await appeler('PATCH', '/api/commandes/1', { jeton: jetonDe('gestionnaire'), json: { statut: 'annulee' } });
  assert.equal(status, 200);
  const remise = prisma.stock.updateMany.mock.calls[0].arguments[0];
  assert.deepEqual(remise, { where: { vetementId: 3, taille: 'L' }, data: { quantite: { increment: 2 } } });
});
