import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { prisma, reinitialiser } from './outils.js';

const { tuerJetonsInactifs } = await import('../src/middlewares/jetonsInactifs.js');

beforeEach(reinitialiser);

test('supprime les sessions sans activité depuis 10 minutes', async () => {
  const avant = Date.now();
  await tuerJetonsInactifs();

  const { where } = prisma.session.deleteMany.mock.calls[0].arguments[0];
  const limite = where.derniereActivite.lt.getTime();
  const dixMinutes = 10 * 60 * 1000;
  assert.ok(limite <= avant - dixMinutes + 1000 && limite >= avant - dixMinutes - 1000);
});
