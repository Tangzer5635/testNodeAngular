import prisma from '../config/prisma.js';
import { CATEGORIE_VIP } from '../roles.js';

// La catégorie VIP n'apparaît que pour le gestionnaire (menu du formulaire admin)
export const getAll = (role) =>
  prisma.categorie.findMany({
    where: role === 'gestionnaire' ? {} : { nom: { not: CATEGORIE_VIP } },
    orderBy: { nom: 'asc' },
  });
