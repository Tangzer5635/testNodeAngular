import { Categorie } from './categorie'

export interface Stock {
    id:number;
    vetementId:number;
    taille:string;
    quantite:number;
}

export interface Vetement {
    id:number;
    nom:string;
    description:string|null;
    prix:string;
    image:string|null;
    categorieId:number;
    categorie:Categorie;
    stocks:Stock[];
}

// Réponse paginée de GET /api/vetements
export interface PageVetements {
    vetements:Vetement[];
    total:number;
}

export type Tri = '' | 'prix-asc' | 'prix-desc' | 'nouveautes';

export interface FiltresVetements {
    recherche:string;
    categorie:string;
    tri:Tri;
    limit:number;
    offset:number;
}

// Ce qu'on envoie à l'API pour créer ou modifier un vêtement
export interface VetementSaisie {
    nom:string;
    description:string|null;
    prix:number;
    image:string|null;
    categorie:string;
    tailles:{ taille:string; stock:number }[];
}
