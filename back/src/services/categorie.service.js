import prisma from '../config/prisma.js';

export const getAll = () => prisma.categorie.findMany({ orderBy: { nom: 'asc' } });
