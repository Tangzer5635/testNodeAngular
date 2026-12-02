import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { HttpError } from '../HttpError.js';

// Lit le jeton de la requête : vérifie la signature puis que sa session existe encore (sinon le jeton a été tué).
// Renvoie le contenu du jeton, ou lance une HttpError 401.
const lireUtilisateur = async (req) => {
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
  return payload;
};

// Routes protégées : jeton obligatoire
export const verifierToken = async (req, res, next) => {
  req.utilisateur = await lireUtilisateur(req);
  next();
};

// Routes publiques : on lit le jeton s'il y en a un valide, sinon on continue en visiteur anonyme
export const lireToken = async (req, res, next) => {
  if (req.headers.authorization) {
    try {
      req.utilisateur = await lireUtilisateur(req);
    } catch {
      // jeton expiré ou tué : on affiche quand même la page publique
    }
  }
  next();
};

// autoriser('gestionnaire') renvoie un middleware qui laisse passer seulement ce(s) rôle(s)
export const autoriser = (...roles) => (req, res, next) => {
  if (!roles.includes(req.utilisateur.role)) {
    throw new HttpError(403, 'Accès refusé pour ton rôle');
  }
  next();
};
