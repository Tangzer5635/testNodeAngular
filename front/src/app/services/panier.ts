import { Injectable, computed, effect, signal } from '@angular/core';
import { Vetement } from '../models/vetement';

export interface LignePanier {
  vetementId: number;
  nom: string;
  image: string | null;
  prix: number;
  taille: string;
  quantite: number;
  stockMax: number;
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

  // Renvoie false si tout le stock de cette taille est déjà dans le panier
  ajouter(v: Vetement, taille: string): boolean {
    const stockMax = v.stocks.find((s) => s.taille === taille)?.quantite ?? 0;
    const existante = this.lignes().find((l) => l.vetementId === v.id && l.taille === taille);

    if ((existante?.quantite ?? 0) >= stockMax) {
      return false;
    }

    if (existante) {
      this.changerQuantite(existante, 1);
    } else {
      this.lignes.update((lignes) => [
        ...lignes,
        { vetementId: v.id, nom: v.nom, image: v.image, prix: Number(v.prix), taille, quantite: 1, stockMax },
      ]);
    }
    return true;
  }

  // +1 ou -1, en restant entre 1 et le stock disponible
  changerQuantite(ligne: LignePanier, ecart: number): void {
    const max = ligne.stockMax ?? Infinity;
    const quantite = Math.min(Math.max(ligne.quantite + ecart, 1), max);
    this.lignes.update((lignes) => lignes.map((l) => (estLaMeme(l, ligne) ? { ...l, quantite } : l)));
  }

  retirer(ligne: LignePanier): void {
    this.lignes.update((lignes) => lignes.filter((l) => !estLaMeme(l, ligne)));
  }

  vider(): void {
    this.lignes.set([]);
  }
}

const estLaMeme = (a: LignePanier, b: LignePanier) => a.vetementId === b.vetementId && a.taille === b.taille;
