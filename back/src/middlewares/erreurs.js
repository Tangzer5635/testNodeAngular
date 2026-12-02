import multer from 'multer';
import { HttpError } from '../HttpError.js';

export const routeIntrouvable = (req, res) => {
  res.status(404).json({ message: `Route introuvable : ${req.method} ${req.originalUrl}` });
};

export const gestionnaireErreurs = (error, req, res, next) => {
  if (error instanceof HttpError) {
    return res.status(error.status).json({ message: error.message });
  }
  if (error instanceof multer.MulterError) {
    const message = error.code === 'LIMIT_FILE_SIZE' ? 'Image trop lourde (5 Mo maximum)' : error.message;
    return res.status(400).json({ message });
  }
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: "Le corps de la requête n'est pas un JSON valide" });
  }
  console.error(error);
  res.status(500).json({ message: 'Erreur serveur' });
};
