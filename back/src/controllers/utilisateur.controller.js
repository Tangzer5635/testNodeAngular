import * as utilisateurService from '../services/utilisateur.service.js';
import { HttpError } from '../HttpError.js';

// /utilisateurs/abc -> 400 au lieu d'une erreur Prisma
const idDe = (req) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    throw new HttpError(400, "L'id doit être un nombre entier");
  }
  return id;
};

// GET /api/utilisateurs?recherche=lea&limit=20&offset=0
export const getAll = async (req, res) => {
  const recherche = typeof req.query.recherche === 'string' ? req.query.recherche : undefined;
  const limit = Math.min(Math.max(Number(req.query.limit) || 20, 1), 50);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  res.json(await utilisateurService.getAll({ recherche, limit, offset }));
};

export const create = async (req, res) => {
  res.status(201).json(await utilisateurService.create(req.body));
};

export const changerRole = async (req, res) => {
  res.json(await utilisateurService.changerRole(idDe(req), req.body?.role, req.utilisateur.sub));
};

export const remove = async (req, res) => {
  await utilisateurService.remove(idDe(req), req.utilisateur.sub);
  res.status(204).end();
};
