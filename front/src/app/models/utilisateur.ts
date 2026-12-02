import { Role } from '../services/auth';

// Un compte tel que l'API le renvoie (jamais le mot de passe)
export interface Compte {
  id: number;
  nom: string;
  email: string;
  role: Role;
}

export interface PageUtilisateurs {
  utilisateurs: Compte[];
  total: number;
}

export interface NouveauCompte {
  nom: string;
  email: string;
  motDePasse: string;
  role: Role;
}
