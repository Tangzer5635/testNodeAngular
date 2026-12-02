import * as commandeService from '../services/commande.service.js';

export const passer = async (req, res) => {
  res.status(201).json(await commandeService.passer(req.utilisateur.sub, req.utilisateur.role, req.body));
};

export const getMiennes = async (req, res) => {
  res.json(await commandeService.getMiennes(req.utilisateur.sub));
};

export const getAll = async (req, res) => {
  res.json(await commandeService.getAll());
};

export const changerStatut = async (req, res) => {
  res.json(await commandeService.changerStatut(Number(req.params.id), req.body?.statut));
};
