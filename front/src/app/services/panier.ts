import { Injectable, computed, effect, signal } from '@angular/core';
import { Vetement } from '../models/vetement';

export interface LignePanier {
  vetementId: number;
  nom: string;
  image: string | null;
  prix: number;
  taille: string;
  quantite: number;
}

const CLE = 'panier';

@Injectable({ providedIn: 'root' })
export class PanierService {
  lignes = signal<LignePanier[]>(JSON.parse(localStorage.getItem(CLE) ?? '[]'));

  nombre = computed(() => this.lignes().reduce((n, l) => n + l.quantite, 0));
  total = computed(() => this.lignes().reduce((t, l) => t + l.prix * l.quantite, 0));

  constructor() {
    effect(() => localStorage.setItem(CLE, JSON.stringify(this.lignes())));
  }

  ajouter(v: Vetement, taille: string): void {
    this.lignes.update((lignes) => {
      const existante = lignes.find((l) => l.vetementId === v.id && l.taille === taille);
      if (existante) {
        return lignes.map((l) => (l === existante ? { ...l, quantite: l.quantite + 1 } : l));
      }
      return [...lignes, { vetementId: v.id, nom: v.nom, image: v.image, prix: Number(v.prix), taille, quantite: 1 }];
    });
  }

  retirer(ligne: LignePanier): void {
    this.lignes.update((lignes) => lignes.filter((l) => l !== ligne));
  }

  vider(): void {
    this.lignes.set([]);
  }
}