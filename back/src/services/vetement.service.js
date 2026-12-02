import prisma from '../config/prisma.js';
import { HttpError } from '../HttpError.js';

const AVEC_DETAILS = {
  categorie: true,
  stocks: { orderBy: { id: 'asc' } },
};

// { nom, description, prix, image, categorie: 'vestes', tailles: [{ taille: 'M', stock: 5 }] } -> données Prisma
const versDonnees = ({ nom, description, prix, image, categorie, tailles = [] } = {}) => {
  if (!nom || prix == null || !categorie) {
    throw new HttpError(400, 'nom, prix et categorie sont obligatoires');
  }
  return {
    nom,
    description,
    prix,
    image,
    categorie: { connect: { nom: categorie } },
    stocks: { create: tailles.map((t) => ({ taille: t.taille, quantite: t.stock })) },
  };
};

// Ordre d'affichage selon le paramètre tri (l'id en second garde une pagination stable)
const TRIS = {
  'prix-asc': [{ prix: 'asc' }, { id: 'asc' }],
  'prix-desc': [{ prix: 'desc' }, { id: 'asc' }],
  nouveautes: [{ id: 'desc' }],
};

// Recherche (nom ou description), filtre par catégorie, tri, pagination limit/offset
export const getAll = async ({ recherche, categorie, tri, limit, offset }) => {
  const where = {};
  if (recherche) {
    where.OR = [
      { nom: { contains: recherche, mode: 'insensitive' } },
      { description: { contains: recherche, mode: 'insensitive' } },
    ];
  }
  if (categorie) {
    where.categorie = { nom: categorie };
  }

  const orderBy = Object.hasOwn(TRIS, tri ?? '') ? TRIS[tri] : [{ id: 'asc' }];

  const [vetements, total] = await prisma.$transaction([
    prisma.vetement.findMany({ where, include: AVEC_DETAILS, orderBy, skip: offset, take: limit }),
    prisma.vetement.count({ where }),
  ]);

  return { vetements, total, limit, offset };
};

export const getById = async (id) => {
  const vetement = await prisma.vetement.findUnique({ where: { id }, include: AVEC_DETAILS });
  if (!vetement) {
    throw new HttpError(404, `Aucun vêtement avec l'id ${id}`);
  }
  return vetement;
};

export const create = (data) => prisma.vetement.create({ data: versDonnees(data), include: AVEC_DETAILS });

export const update = async (id, data) => {
  await getById(id);
  const donnees = versDonnees(data);
  return prisma.vetement.update({
    where: { id },
    data: { ...donnees, stocks: { deleteMany: {}, ...donnees.stocks } },
    include: AVEC_DETAILS,
  });
};

export const remove = async (id) => {
  await getById(id);
  await prisma.vetement.delete({ where: { id } });
};
