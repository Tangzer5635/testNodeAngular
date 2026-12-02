import prisma from '../config/prisma.js';
import { HttpError } from '../HttpError.js';
import { CATEGORIE_VIP, peutVoirVip } from '../roles.js';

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
// Règles VIP :
// - demander la catégorie vip sans en avoir le droit -> 403
// - sans catégorie demandée, les articles VIP sont exclus (sauf pour le gestionnaire qui gère tout)
export const getAll = async ({ recherche, categorie, tri, limit, offset, role }) => {
  const where = {};
  if (recherche) {
    where.OR = [
      { nom: { contains: recherche, mode: 'insensitive' } },
      { description: { contains: recherche, mode: 'insensitive' } },
    ];
  }
  if (categorie === CATEGORIE_VIP && !peutVoirVip(role)) {
    throw new HttpError(403, 'Collection réservée aux membres VIP');
  }
  if (categorie) {
    where.categorie = { nom: categorie };
  } else if (role !== 'gestionnaire') {
    where.categorie = { nom: { not: CATEGORIE_VIP } };
  }

  const orderBy = Object.hasOwn(TRIS, tri ?? '') ? TRIS[tri] : [{ id: 'asc' }];

  const [vetements, total] = await prisma.$transaction([
    prisma.vetement.findMany({ where, include: AVEC_DETAILS, orderBy, skip: offset, take: limit }),
    prisma.vetement.count({ where }),
  ]);

  return { vetements, total, limit, offset };
};

const trouver = async (id) => {
  const vetement = await prisma.vetement.findUnique({ where: { id }, include: AVEC_DETAILS });
  if (!vetement) {
    throw new HttpError(404, `Aucun vêtement avec l'id ${id}`);
  }
  return vetement;
};

// Un article VIP demandé sans le droit de le voir : 404, pour ne même pas révéler qu'il existe
export const getById = async (id, role) => {
  const vetement = await trouver(id);
  if (vetement.categorie.nom === CATEGORIE_VIP && !peutVoirVip(role)) {
    throw new HttpError(404, `Aucun vêtement avec l'id ${id}`);
  }
  return vetement;
};

export const create = (data) => prisma.vetement.create({ data: versDonnees(data), include: AVEC_DETAILS });

export const update = async (id, data) => {
  await trouver(id);
  const donnees = versDonnees(data);
  return prisma.vetement.update({
    where: { id },
    data: { ...donnees, stocks: { deleteMany: {}, ...donnees.stocks } },
    include: AVEC_DETAILS,
  });
};

export const remove = async (id) => {
  await trouver(id);
  await prisma.vetement.delete({ where: { id } });
};
