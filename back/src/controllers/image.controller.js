import { HttpError } from '../HttpError.js';

// POST /api/images (multipart, champ "image") -> { image: 'nom-du-fichier.jpg' }
export const upload = (req, res) => {
  if (!req.file) {
    throw new HttpError(400, 'Aucune image envoyée (champ "image")');
  }
  res.status(201).json({ image: req.file.filename });
};
