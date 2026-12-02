import * as vetementService from '../services/vetement.service.js';

// GET /api/vetements?recherche=jean&categorie=pantalons&limit=12&offset=0
export const getAll = async (req, res) => {
  const { recherche, categorie } = req.query;
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
  const offset = Math.max(Number(req.query.offset) || 0, 0);

  res.json(await vetementService.getAll({ recherche, categorie, limit, offset }));
};

export const getById = async (req, res) => {
  res.json(await vetementService.getById(Number(req.params.id)));
};

export const create = async (req, res) => {
  res.status(201).json(await vetementService.create(req.body));
};

export const update = async (req, res) => {
  res.json(await vetementService.update(Number(req.params.id), req.body));
};

export const remove = async (req, res) => {
  await vetementService.remove(Number(req.params.id));
  res.status(204).end();
};
