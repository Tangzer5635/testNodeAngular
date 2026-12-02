import express from 'express';
import { verifierToken, estAdmin } from './middlewares/auth.js';
import * as auth from './controllers/auth.controller.js';
import * as categories from './controllers/categorie.controller.js';
import * as vetements from './controllers/vetement.controller.js';
import * as commandes from './controllers/commande.controller.js';
import * as images from './controllers/image.controller.js';
import { uploadImage } from './middlewares/upload.js';

const router = express.Router();
const admin = [verifierToken, estAdmin];

router.post('/auth/inscription', auth.inscription);
router.post('/auth/login', auth.login);
router.post('/auth/logout', verifierToken, auth.logout);

router.get('/categories', categories.getAll);

router.get('/vetements', vetements.getAll);
router.get('/vetements/:id', vetements.getById);
router.post('/vetements', admin, vetements.create);
router.put('/vetements/:id', admin, vetements.update);
router.delete('/vetements/:id', admin, vetements.remove);

router.post('/images', admin, uploadImage, images.upload);

router.post('/commandes', verifierToken, commandes.passer);
router.get('/commandes/miennes', verifierToken, commandes.getMiennes);
router.get('/commandes', admin, commandes.getAll);
router.patch('/commandes/:id', admin, commandes.changerStatut);

export default router;
