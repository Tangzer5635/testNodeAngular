import prisma from '../config/prisma.js';
import { HttpError } from '../HttpError.js';
import { CATEGORIE_VIP, peutVoirVip } from '../roles.js';

const STATUTS = ['en_attente', 'expediee', 'annulee'];

// body : { adresse, lignes: [{ vetementId, taille, quantite }] }
export const passer = async (utilisateurId, role, { adresse, lignes } = {}) => {
  if (!adresse || !Array.isArray(lignes) || lignes.length === 0) {
    throw new HttpError(400, 'adresse et lignes sont obligatoires');
  }

  return prisma.$transaction(async (tx) => {
    let total = 0;
    const lignesCommande = [];

    for (const { vetementId, taille, quantite } of lignes) {
      // Sans ce contrôle, une quantité négative augmenterait le stock
      if (!Number.isInteger(vetementId) || typeof taille !== 'string' || !Number.isInteger(quantite) || quantite < 1) {
        throw new HttpError(400, 'Ligne invalide : vetementId, taille et quantite (entier ≥ 1) sont attendus');
      }

      // Décrémente seulement s'il reste assez de stock.
      const { count } = await tx.stock.updateMany({
        where: { vetementId, taille, quantite: { gte: quantite } },
        data: { quantite: { decrement: quantite } },
      });
      const vetement = await tx.vetement.findUnique({ where: { id: vetementId }, include: { categorie: true } });
      if (!vetement) {
        throw new HttpError(404, `Le vêtement ${vetementId} n'existe plus`);
      }
      // Si on lance une erreur ici, la transaction annule aussi la baisse de stock
      if (vetement.categorie?.nom === CATEGORIE_VIP && !peutVoirVip(role)) {
        throw new HttpError(403, `« ${vetement.nom} » est réservé aux membres VIP`);
      }
      if (count === 0) {
        throw new HttpError(409, `Plus assez de stock pour « ${vetement.nom} » en taille ${taille}`);
      }
      total += Number(vetement.prix) * quantite;
      lignesCommande.push({ vetementId, taille, quantite, nom: vetement.nom, prixUnitaire: vetement.prix });
    }

    return tx.commande.create({
      data: { utilisateurId, adresse, total, lignes: { create: lignesCommande } },
      include: { lignes: true },
    });
  });
};

export const getMiennes = (utilisateurId) =>
  prisma.commande.findMany({ where: { utilisateurId }, include: { lignes: true }, orderBy: { id: 'desc' } });

export const getAll = () =>
  prisma.commande.findMany({
    include: { lignes: true, utilisateur: { select: { nom: true, email: true } } },
    orderBy: { id: 'desc' },
  });

export const changerStatut = async (id, statut) => {
  if (!STATUTS.includes(statut)) {
    throw new HttpError(400, `Statut inconnu. Valeurs acceptées : ${STATUTS.join(', ')}`);
  }

  return prisma.$transaction(async (tx) => {
    const commande = await tx.commande.findUnique({ where: { id }, include: { lignes: true } });
    if (!commande) {
      throw new HttpError(404, `Aucune commande avec l'id ${id}`);
    }
    if (commande.statut !== 'en_attente') {
      throw new HttpError(409, `La commande est déjà ${commande.statut}`);
    }
    // Annuler remet les articles en stock.
    if (statut === 'annulee') {
      for (const { vetementId, taille, quantite } of commande.lignes) {
        if (vetementId) {
          await tx.stock.updateMany({ where: { vetementId, taille }, data: { quantite: { increment: quantite } } });
        }
      }
    }
    return tx.commande.update({ where: { id }, data: { statut }, include: { lignes: true } });
  });
};
