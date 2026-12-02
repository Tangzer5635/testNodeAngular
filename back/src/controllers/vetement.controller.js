import * as vetementService from '../services/vetement.service.js';

export const getAll = async (req, res) => {
  res.json(await vetementService.getAll());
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
