import prisma from '../config/prisma.js';

const DIX_MINUTES = 10 * 60 * 1000;

// Supprime les sessions sans activité depuis 10 minutes : leurs jetons ne passent plus verifierToken.
export const tuerJetonsInactifs = async () => {
  const { count } = await prisma.session.deleteMany({
    where: { derniereActivite: { lt: new Date(Date.now() - DIX_MINUTES) } },
  });
  if (count > 0) {
    console.log(`${count} jeton(s) inactif(s) supprimé(s)`);
  }
};

// Lance la vérification toutes les 10 minutes.
export const demarrerVerificationJetons = () =>
  setInterval(() => tuerJetonsInactifs().catch(console.error), DIX_MINUTES);
