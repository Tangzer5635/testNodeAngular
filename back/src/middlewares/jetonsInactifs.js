import prisma from '../config/prisma.js';

const DIX_MINUTES = 10 * 60 * 1000;

export const tuerJetonsInactifs = async () => {
  const { count } = await prisma.session.deleteMany({
    where: { derniereActivite: { lt: new Date(Date.now() - DIX_MINUTES) } },
  });
  if (count > 0) {
    console.log(`${count} jeton(s) inactif(s) supprimé(s)`);
  }
};

export const demarrerVerificationJetons = () =>
  setInterval(() => tuerJetonsInactifs().catch(console.error), DIX_MINUTES);
