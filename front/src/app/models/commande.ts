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