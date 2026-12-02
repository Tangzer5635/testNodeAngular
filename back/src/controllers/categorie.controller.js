import * as categorieService from '../services/categorie.service.js';

export const getAll = async (req, res) => {
  res.json(await categorieService.getAll(req.utilisateur?.role));
};
