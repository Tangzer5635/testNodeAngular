import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { HttpError } from '../HttpError.js';

// Dossier où sont rangées les photos (servies sur /images)
export const DOSSIER_IMAGES = process.env.IMAGES_DIR ?? path.join(import.meta.dirname, '..', '..', 'public', 'images');

const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

// Reçoit un fichier dans le champ "image" du formulaire, 5 Mo max, nom de fichier unique
export const uploadImage = multer({
  storage: multer.diskStorage({
    destination: DOSSIER_IMAGES,
    filename: (req, fichier, cb) => cb(null, `${crypto.randomUUID()}${EXTENSIONS[fichier.mimetype]}`),
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, fichier, cb) => {
    if (EXTENSIONS[fichier.mimetype]) {
      cb(null, true);
    } else {
      cb(new HttpError(400, 'Seules les images JPG, PNG ou WEBP sont acceptées'));
    }
  },
}).single('image');
