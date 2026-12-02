import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { prisma, reinitialiser, appeler, jetonDe } from './outils.js';

beforeEach(reinitialiser);

// L'admin de jetonDe('admin') a l'id 1 (sub par défaut)
const compte = { id: 5, nom: 'Léa', email: 'lea@test.fr', role: 'client' };

test('un gestionnaire ne voit pas les utilisateurs : 403', async () => {
  const { status } = await appeler('GET', '/api/utilisateurs', { jeton: jetonDe('gestionnaire') });
  assert.equal(status, 403);
});

test("la liste n'expose jamais le mot de passe", async () => {
  prisma.utilisateur.findMany.mock.mockImplementation(async () => [compte]);
  prisma.utilisateur.count.mock.mockImplementation(async () => 1);

  const { status, corps } = await appeler('GET', '/api/utilisateurs?recherche=lea', { jeton: jetonDe('admin') });
  assert.equal(status, 200);
  assert.deepEqual(corps, { utilisateurs: [compte], total: 1 });

  const { select, where } = prisma.utilisateur.findMany.mock.calls[0].arguments[0];
  assert.equal(select.motDePasseHash, undefined);
  assert.equal(where.OR.length, 2);
});

test('créer un compte avec un rôle inconnu : 400', async () => {
  const { status } = await appeler('POST', '/api/utilisateurs', {
    jeton: jetonDe('admin'),
    json: { nom: 'Tom', email: 'tom@test.fr', motDePasse: '12345678', role: 'roi' },
  });
  assert.equal(status, 400);
});

test('créer un compte avec un email déjà pris : 409', async () => {
  prisma.utilisateur.findUnique.mock.mockImplementation(async () => compte);
  const { status } = await appeler('POST', '/api/utilisateurs', {
    jeton: jetonDe('admin'),
    json: { nom: 'Léa', email: 'lea@test.fr', motDePasse: '12345678', role: 'gestionnaire' },
  });
  assert.equal(status, 409);
  assert.equal(prisma.utilisateur.create.mock.callCount(), 0);
});

test('créer un gestionnaire : mot de passe hashé, pas renvoyé', async () => {
  const { status } = await appeler('POST', '/api/utilisateurs', {
    jeton: jetonDe('admin'),
    json: { nom: 'Gest', email: 'Gest@Test.fr', motDePasse: '12345678', role: 'gestionnaire' },
  });
  assert.equal(status, 201);
  const { data, select } = prisma.utilisateur.create.mock.calls[0].arguments[0];
  assert.equal(data.email, 'gest@test.fr');
  assert.equal(data.role, 'gestionnaire');
  assert.notEqual(data.motDePasseHash, '12345678');
  assert.equal(select.motDePasseHash, undefined);
});

test('changer vers un rôle inconnu : 400', async () => {
  const { status } = await appeler('PATCH', '/api/utilisateurs/5/role', { jeton: jetonDe('admin'), json: { role: 'roi' } });
  assert.equal(status, 400);
  assert.equal(prisma.utilisateur.update.mock.callCount(), 0);
});

test('changer le rôle supprime les sessions de l’utilisateur', async () => {
  prisma.utilisateur.findUnique.mock.mockImplementation(async () => compte);
  const { status } = await appeler('PATCH', '/api/utilisateurs/5/role', { jeton: jetonDe('admin'), json: { role: 'vip' } });
  assert.equal(status, 200);
  assert.deepEqual(prisma.utilisateur.update.mock.calls[0].arguments[0].data, { role: 'vip' });
  assert.deepEqual(prisma.session.deleteMany.mock.calls[0].arguments[0], { where: { utilisateurId: 5 } });
});

test('changer le rôle d’un compte inexistant : 404', async () => {
  const { status } = await appeler('PATCH', '/api/utilisateurs/99/role', { jeton: jetonDe('admin'), json: { role: 'vip' } });
  assert.equal(status, 404);
});

test('un admin ne peut pas changer son propre rôle : 400', async () => {
  const { status } = await appeler('PATCH', '/api/utilisateurs/1/role', { jeton: jetonDe('admin'), json: { role: 'client' } });
  assert.equal(status, 400);
});

test('un admin ne peut pas se supprimer : 400', async () => {
  const { status } = await appeler('DELETE', '/api/utilisateurs/1', { jeton: jetonDe('admin') });
  assert.equal(status, 400);
  assert.equal(prisma.utilisateur.delete.mock.callCount(), 0);
});

test('supprimer un compte : 204', async () => {
  prisma.utilisateur.findUnique.mock.mockImplementation(async () => compte);
  const { status } = await appeler('DELETE', '/api/utilisateurs/5', { jeton: jetonDe('admin') });
  assert.equal(status, 204);
  assert.deepEqual(prisma.utilisateur.delete.mock.calls[0].arguments[0], { where: { id: 5 } });
});

test('id qui n’est pas un nombre : 400', async () => {
  const { status } = await appeler('DELETE', '/api/utilisateurs/abc', { jeton: jetonDe('admin') });
  assert.equal(status, 400);
});
