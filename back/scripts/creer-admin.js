import bcrypt from 'bcryptjs';
import prisma from '../src/config/prisma.js';
import { ROLES } from '../src/roles.js';

// Le rôle est optionnel : admin par défaut
const [, , email, motDePasse, roleSaisi = 'admin'] = process.argv;

if (!email || !motDePasse) {
  console.error('Utilisation : npm run creer-admin -- <email> <mot de passe> [role]');
  process.exit(1);
}

const role = roleSaisi.trim().toLowerCase();
if (!ROLES.includes(role)) {
  console.error(`Rôle inconnu : ${role}. Rôles possibles : ${ROLES.join(', ')}`);
  process.exit(1);
}

const adresse = email.trim().toLowerCase();
const motDePasseHash = await bcrypt.hash(motDePasse, 10);

await prisma.utilisateur.upsert({
  where: { email: adresse },
  create: { email: adresse, nom: role, motDePasseHash, role },
  update: { motDePasseHash, role },
});

console.log(`Compte ${role} enregistré : ${adresse}`);
await prisma.$disconnect();
