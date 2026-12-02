import express from 'express';
import { verifierToken, lireToken, autoriser } from './middlewares/auth.js';
import * as auth from './controllers/auth.controller.js';
import * as categories from './controllers/categorie.controller.js';
import * as vetements from './controllers/vetement.controller.js';
import * as commandes from './controllers/commande.controller.js';
import * as images from './controllers/image.controller.js';
import * as utilisateurs from './controllers/utilisateur.controller.js';
import { uploadImage } from './middlewares/upload.js';

const router = express.Router();
const gestion = [verifierToken, autoriser('gestionnaire')];
const admin = [verifierToken, autoriser('admin')];

router.post('/auth/inscription', auth.inscription);
router.post('/auth/login', auth.login);
router.post('/auth/logout', verifierToken, auth.logout);

router.get('/categories', lireToken, categories.getAll);

router.get('/vetements', lireToken, vetements.getAll);
router.get('/vetements/:id', lireToken, vetements.getById);
router.post('/vetements', gestion, vetements.create);
router.put('/vetements/:id', gestion, vetements.update);
router.delete('/vetements/:id', gestion, vetements.remove);

router.post('/images', gestion, uploadImage, images.upload);

router.post('/commandes', verifierToken, commandes.passer);
router.get('/commandes/miennes', verifierToken, commandes.getMiennes);
router.get('/commandes', gestion, commandes.getAll);
router.patch('/commandes/:id', gestion, commandes.changerStatut);

router.get('/utilisateurs', admin, utilisateurs.getAll);
router.post('/utilisateurs', admin, utilisateurs.create);
router.patch('/utilisateurs/:id/role', admin, utilisateurs.changerRole);
router.delete('/utilisateurs/:id', admin, utilisateurs.remove);

export default router;
