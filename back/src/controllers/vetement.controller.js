import * as vetementService from '../services/vetement.service.js';

// Ignore un paramètre envoyé plusieurs fois (?tri=a&tri=b donne un tableau)
const texte = (valeur) => (typeof valeur === 'string' ? valeur : undefined);

// GET /api/vetements?recherche=jean&categorie=pantalons&tri=prix-asc&limit=12&offset=0
export const getAll = async (req, res) => {
  const recherche = texte(req.query.recherche);
  const categorie = texte(req.query.categorie);
  const tri = texte(req.query.tri);
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 50);
  const offset = Math.max(Number(req.query.offset) || 0, 0);

  const role = req.utilisateur?.role; // undefined pour un visiteur
  res.json(await vetementService.getAll({ recherche, categorie, tri, limit, offset, role }));
};

export const getById = async (req, res) => {
  res.json(await vetementService.getById(Number(req.params.id), req.utilisateur?.role));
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
