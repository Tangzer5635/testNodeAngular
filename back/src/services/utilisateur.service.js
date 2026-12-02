import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { HttpError } from '../HttpError.js';
import { ROLES } from '../roles.js';

// Ce qu'on renvoie d'un utilisateur : jamais le hash du mot de passe
const CHAMPS_PUBLICS = { id: true, nom: true, email: true, role: true };

const verifierRole = (role) => {
  if (!ROLES.includes(role)) {
    throw new HttpError(400, `Rôle inconnu. Rôles possibles : ${ROLES.join(', ')}`);
  }
};

const trouver = async (id) => {
  const utilisateur = await prisma.utilisateur.findUnique({ where: { id }, select: CHAMPS_PUBLICS });
  if (!utilisateur) {
    throw new HttpError(404, `Aucun utilisateur avec l'id ${id}`);
  }
  return utilisateur;
};

export const getAll = async ({ recherche, limit, offset }) => {
  const where = recherche
    ? {
        OR: [
          { nom: { contains: recherche, mode: 'insensitive' } },
          { email: { contains: recherche, mode: 'insensitive' } },
        ],
      }
    : {};

  const [utilisateurs, total] = await prisma.$transaction([
    prisma.utilisateur.findMany({ where, select: CHAMPS_PUBLICS, orderBy: { id: 'asc' }, take: limit, skip: offset }),
    prisma.utilisateur.count({ where }),
  ]);
  return { utilisateurs, total };
};

export const create = async ({ nom, email, motDePasse, role } = {}) => {
  if (!nom || !email || !motDePasse || !role) {
    throw new HttpError(400, 'nom, email, motDePasse et role sont obligatoires');
  }
  verifierRole(role);
  if (motDePasse.length < 8) {
    throw new HttpError(400, 'Le mot de passe doit faire au moins 8 caractères');
  }

  const adresse = email.trim().toLowerCase();
  if (await prisma.utilisateur.findUnique({ where: { email: adresse } })) {
    throw new HttpError(409, 'Un compte existe déjà avec cet email');
  }

  return prisma.utilisateur.create({
    data: { nom, email: adresse, role, motDePasseHash: await bcrypt.hash(motDePasse, 10) },
    select: CHAMPS_PUBLICS,
  });
};

// Changer le rôle supprime les sessions : l'utilisateur doit se reconnecter avec son nouveau rôle
export const changerRole = async (id, role, idAdmin) => {
  verifierRole(role);
  if (id === idAdmin) {
    throw new HttpError(400, 'Tu ne peux pas changer ton propre rôle');
  }
  await trouver(id);

  const [utilisateur] = await prisma.$transaction([
    prisma.utilisateur.update({ where: { id }, data: { role }, select: CHAMPS_PUBLICS }),
    prisma.session.deleteMany({ where: { utilisateurId: id } }),
  ]);
  return utilisateur;
};

export const remove = async (id, idAdmin) => {
  if (id === idAdmin) {
    throw new HttpError(400, 'Tu ne peux pas supprimer ton propre compte');
  }
  await trouver(id);
  await prisma.utilisateur.delete({ where: { id } });
};
