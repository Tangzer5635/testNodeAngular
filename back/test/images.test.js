import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { appeler, jetonDe } from './outils.js';

const formulaireAvec = (contenu, type, nom) => {
  const formulaire = new FormData();
  formulaire.append('image', new Blob([contenu], { type }), nom);
  return formulaire;
};

test('envoyer une image sans jeton : 401', async () => {
  const { status } = await appeler('POST', '/api/images', { formulaire: formulaireAvec('x', 'image/png', 'a.png') });
  assert.equal(status, 401);
});

test('envoyer une image en tant que client : 403', async () => {
  const { status } = await appeler('POST', '/api/images', {
    jeton: jetonDe('client'),
    formulaire: formulaireAvec('x', 'image/png', 'a.png'),
  });
  assert.equal(status, 403);
});

test("un fichier qui n'est pas une image est refusé", async () => {
  const { status } = await appeler('POST', '/api/images', {
    jeton: jetonDe('gestionnaire'),
    formulaire: formulaireAvec('bonjour', 'text/plain', 'note.txt'),
  });
  assert.equal(status, 400);
});

test('sans fichier : 400', async () => {
  const { status } = await appeler('POST', '/api/images', { jeton: jetonDe('gestionnaire'), formulaire: new FormData() });
  assert.equal(status, 400);
});

test('une image PNG est enregistrée sous un nom unique', async () => {
  const { status, corps } = await appeler('POST', '/api/images', {
    jeton: jetonDe('gestionnaire'),
    formulaire: formulaireAvec('faux-png', 'image/png', 'photo.png'),
  });
  assert.equal(status, 201);
  assert.match(corps.image, /^[0-9a-f-]{36}\.png$/);
  assert.ok(fs.existsSync(path.join(process.env.IMAGES_DIR, corps.image)));
});
