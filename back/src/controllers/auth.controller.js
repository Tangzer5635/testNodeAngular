import * as authService from '../services/auth.service.js';

export const inscription = async (req, res) => {
  res.status(201).json(await authService.inscription(req.body));
};

export const login = async (req, res) => {
  res.json(await authService.connexion(req.body));
};

export const logout = async (req, res) => {
  await authService.deconnexion(req.utilisateur.jti);
  res.status(204).end();
};
