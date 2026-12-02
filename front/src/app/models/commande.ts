export interface LigneCommande {
  id: number;
  vetementId: number | null;
  nom: string;
  taille: string;
  prixUnitaire: string;
  quantite: number;
}

export interface Commande {
  id: number;
  adresse: string;
  total: string;
  statut: 'en_attente' | 'expediee' | 'annulee';
  creeLe: string;
  lignes: LigneCommande[];
  utilisateur?: { nom: string; email: string };
}

export type Statut = Commande['statut'];

// Texte affiché pour chaque statut
export const LIBELLES_STATUT: Record<Statut, string> = {
  en_attente: 'En attente',
  expediee: 'Expédiée',
  annulee: 'Annulée',
};
