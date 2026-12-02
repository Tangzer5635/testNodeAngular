import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma, reinitialiser, appeler, jetonDe, SESSION } from './outils.js';

beforeEach(reinitialiser);

const compte = { id: 1, email: 'lea@test.fr', nom: 'Léa', role: 'client', motDePasseHash: bcrypt.hashSync('bon-mot-de-passe', 4) };

test('inscription sans email renvoie 400', async () => {
  const { status } = await appeler('POST', '/api/auth/inscription', { json: { nom: 'Léa', motDePasse: '12345678' } });
  assert.equal(status, 400);
});

test('inscription avec un email déjà pris renvoie 409', async () => {
  prisma.utilisateur.findUnique.mock.mockImplementation(async () => compte);
  const { status } = await appeler('POST', '/api/auth/inscription', {
    json: { nom: 'Léa', email: compte.email, motDePasse: '12345678' },
  });
  assert.equal(status, 409);
});

test('inscription : le mot de passe est enregistré hashé', async () => {
  const { status, corps } = await appeler('POST', '/api/auth/inscription', {
    json: { nom: 'Léa', email: 'nouvelle@test.fr', motDePasse: '12345678' },
  });
  assert.equal(status, 201);
  assert.ok(corps.token);
  const { data } = prisma.utilisateur.create.mock.calls[0].arguments[0];
  assert.notEqual(data.motDePasseHash, '12345678');
  assert.ok(await bcrypt.compare('12345678', data.motDePasseHash));
});

test('login avec un mauvais mot de passe renvoie 401', async () => {
  prisma.utilisateur.findUnique.mock.mockImplementation(async () => compte);
  const { status } = await appeler('POST', '/api/auth/login', { json: { email: compte.email, motDePasse: 'faux' } });
  assert.equal(status, 401);
  assert.equal(prisma.session.create.mock.callCount(), 0);
});

test('login réussi : crée une session et met son id dans le jeton', async () => {
  prisma.utilisateur.findUnique.mock.mockImplementation(async () => compte);
  const { status, corps } = await appeler('POST', '/api/auth/login', {
    json: { email: compte.email, motDePasse: 'bon-mot-de-passe' },
  });
  assert.equal(status, 200);
  const contenu = jwt.verify(corps.token, process.env.JWT_SECRET);
  assert.equal(contenu.jti, SESSION);
  assert.equal(contenu.role, 'client');
  assert.deepEqual(prisma.session.create.mock.calls[0].arguments[0], { data: { utilisateurId: compte.id } });
});

test('route protégée sans jeton : 401', async () => {
  const { status } = await appeler('GET', '/api/commandes/miennes');
  assert.equal(status, 401);
});

test('jeton signé avec une autre clé : 401', async () => {
  const faux = jwt.sign({ sub: 1, role: 'admin' }, 'pas-la-bonne-cle', { jwtid: SESSION });
  const { status } = await appeler('GET', '/api/commandes/miennes', { jeton: faux });
  assert.equal(status, 401);
});

test('jeton expiré : 401', async () => {
  const expire = jwt.sign({ sub: 1, exp: Math.floor(Date.now() / 1000) - 60 }, process.env.JWT_SECRET, { jwtid: SESSION });
  const { status } = await appeler('GET', '/api/commandes/miennes', { jeton: expire });
  assert.equal(status, 401);
});

test('jeton dont la session a été tuée : 401 « Session expirée »', async () => {
  prisma.session.updateMany.mock.mockImplementation(async () => ({ count: 0 }));
  const { status, corps } = await appeler('GET', '/api/commandes/miennes', { jeton: jetonDe('client') });
  assert.equal(status, 401);
  assert.match(corps.message, /Session expirée/);
});

test("un jeton valide met à jour la dernière activité de sa session", async () => {
  const { status } = await appeler('GET', '/api/commandes/miennes', { jeton: jetonDe('client') });
  assert.equal(status, 200);
  const { where, data } = prisma.session.updateMany.mock.calls[0].arguments[0];
  assert.deepEqual(where, { id: SESSION });
  assert.ok(data.derniereActivite instanceof Date);
});

test('logout supprime la session du jeton', async () => {
  const { status } = await appeler('POST', '/api/auth/logout', { jeton: jetonDe('client') });
  assert.equal(status, 204);
  assert.deepEqual(prisma.session.deleteMany.mock.calls[0].arguments[0], { where: { id: SESSION } });
});

test('un client sur une route de gestion : 403', async () => {
  const { status } = await appeler('GET', '/api/commandes', { jeton: jetonDe('client') });
  assert.equal(status, 403);
});
