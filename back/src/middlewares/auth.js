import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { HttpError } from '../HttpError.js';

// Vérifie le JWT puis que sa session existe encore en base (sinon le jeton a été tué).
export const verifierToken = async (req, res, next) => {
  const jeton = req.headers.authorization?.replace('Bearer ', '');
  if (!jeton) {
    throw new HttpError(401, 'Authentification requise');
  }

  let payload;
  try {
    payload = jwt.verify(jeton, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new HttpError(401, 'Jeton invalide ou expiré');
  }

  const { count } = await prisma.session.updateMany({
    where: { id: payload.jti },
    data: { derniereActivite: new Date() },
  });
  if (count === 0) {
    throw new HttpError(401, 'Session expirée, reconnecte-toi');
  }

  req.utilisateur = payload;
  next();
};

export const estAdmin = (req, res, next) => {
  if (req.utilisateur.role !== 'admin') {
    throw new HttpError(403, 'Accès réservé aux admins');
  }
  next();
};
