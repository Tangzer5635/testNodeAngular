import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { prisma, reinitialiser, appeler, jetonDe } from './outils.js';

beforeEach(reinitialiser);

// Arguments du dernier findMany envoyé à Prisma
const requetePrisma = () => prisma.vetement.findMany.mock.calls[0].arguments[0];

test('GET /api/vetements renvoie les vêtements et le total', async () => {
  prisma.vetement.findMany.mock.mockImplementation(async () => [{ id: 1, nom: 'Jean' }]);
  prisma.vetement.count.mock.mockImplementation(async () => 40);

  const { status, corps } = await appeler('GET', '/api/vetements');
  assert.equal(status, 200);
  assert.deepEqual(corps.vetements, [{ id: 1, nom: 'Jean' }]);
  assert.equal(corps.total, 40);
});

test('pagination : limit devient take, offset devient skip', async () => {
  await appeler('GET', '/api/vetements?limit=6&offset=12');
  assert.equal(requetePrisma().take, 6);
  assert.equal(requetePrisma().skip, 12);
});

test('pagination : limit plafonné à 50', async () => {
  await appeler('GET', '/api/vetements?limit=1000');
  assert.equal(requetePrisma().take, 50);
});

test('recherche dans le nom et la description, filtre par catégorie', async () => {
  await appeler('GET', '/api/vetements?recherche=jean&categorie=pantalons');
  const { where } = requetePrisma();
  assert.deepEqual(where.OR, [
    { nom: { contains: 'jean', mode: 'insensitive' } },
    { description: { contains: 'jean', mode: 'insensitive' } },
  ]);
  assert.deepEqual(where.categorie, { nom: 'pantalons' });
  // le total est compté avec les mêmes filtres
  assert.deepEqual(prisma.vetement.count.mock.calls[0].arguments[0].where, where);
});

test('tri par prix décroissant', async () => {
  await appeler('GET', '/api/vetements?tri=prix-desc');
  assert.deepEqual(requetePrisma().orderBy, [{ prix: 'desc' }, { id: 'asc' }]);
});

test('tri inconnu : ordre par défaut', async () => {
  for (const tri of ['nimporte-quoi', 'constructor']) {
    reinitialiser();
    await appeler('GET', `/api/vetements?tri=${tri}`);
    assert.deepEqual(requetePrisma().orderBy, [{ id: 'asc' }]);
  }
});

test('vêtement introuvable : 404', async () => {
  const { status } = await appeler('GET', '/api/vetements/999');
  assert.equal(status, 404);
});

test('créer un vêtement sans nom : 400', async () => {
  const { status } = await appeler('POST', '/api/vetements', {
    jeton: jetonDe('gestionnaire'),
    json: { prix: 10, categorie: 'sweats' },
  });
  assert.equal(status, 400);
  assert.equal(prisma.vetement.create.mock.callCount(), 0);
});

test('un client ne peut pas créer de vêtement : 403', async () => {
  const { status } = await appeler('POST', '/api/vetements', {
    jeton: jetonDe('client'),
    json: { nom: 'Pull', prix: 10, categorie: 'sweats' },
  });
  assert.equal(status, 403);
});

test('un admin ne gère plus les vêtements : 403', async () => {
  const { status } = await appeler('POST', '/api/vetements', {
    jeton: jetonDe('admin'),
    json: { nom: 'Pull', prix: 10, categorie: 'sweats' },
  });
  assert.equal(status, 403);
  assert.equal(prisma.vetement.create.mock.callCount(), 0);
});

test('créer un vêtement avec ses tailles', async () => {
  const { status } = await appeler('POST', '/api/vetements', {
    jeton: jetonDe('gestionnaire'),
    json: { nom: 'Pull', prix: 10, categorie: 'sweats', tailles: [{ taille: 'M', stock: 4 }] },
  });
  assert.equal(status, 201);
  const { data } = prisma.vetement.create.mock.calls[0].arguments[0];
  assert.deepEqual(data.categorie, { connect: { nom: 'sweats' } });
  assert.deepEqual(data.stocks, { create: [{ taille: 'M', quantite: 4 }] });
});
