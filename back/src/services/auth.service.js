import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma.js';
import { HttpError } from '../HttpError.js';

// Crée une session en base et un JWT qui porte son id (jti).
const creerJeton = async (utilisateur) => {
  const session = await prisma.session.create({ data: { utilisateurId: utilisateur.id } });
  const token = jwt.sign(
    { sub: utilisateur.id, email: utilisateur.email, nom: utilisateur.nom, role: utilisateur.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN ?? '2h', jwtid: session.id }
  );
  return { token };
};

export const inscription = async ({ nom, email, motDePasse } = {}) => {
  if (!nom || !email || !motDePasse) {
    throw new HttpError(400, 'nom, email et motDePasse sont obligatoires');
  }
  const existe = await prisma.utilisateur.findUnique({ where: { email } });
  if (existe) {
    throw new HttpError(409, 'Un compte existe déjà avec cet email');
  }
  const utilisateur = await prisma.utilisateur.create({
    data: { nom, email, motDePasseHash: await bcrypt.hash(motDePasse, 10) },
  });
  return creerJeton(utilisateur);
};

export const connexion = async ({ email, motDePasse } = {}) => {
  const utilisateur = email ? await prisma.utilisateur.findUnique({ where: { email } }) : null;
  if (!utilisateur || !(await bcrypt.compare(motDePasse ?? '', utilisateur.motDePasseHash))) {
    throw new HttpError(401, 'Email ou mot de passe incorrect');
  }
  return creerJeton(utilisateur);
};

export const deconnexion = (sessionId) => prisma.session.deleteMany({ where: { id: sessionId } });
