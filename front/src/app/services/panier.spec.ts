import { TestBed } from '@angular/core/testing';
import { PanierService } from './panier';
import { Vetement } from '../models/vetement';

const hoodie: Vetement = {
  id: 1,
  nom: 'Hoodie noir',
  description: null,
  prix: '49.99',
  image: 'hoodie-noir.jpg',
  categorieId: 1,
  categorie: { id: 1, nom: 'sweats' },
  stocks: [
    { id: 1, vetementId: 1, taille: 'M', quantite: 2 },
    { id: 2, vetementId: 1, taille: 'L', quantite: 0 },
  ],
};

describe('PanierService', () => {
  let panier: PanierService;

  beforeEach(() => {
    localStorage.clear();
    panier = TestBed.inject(PanierService);
  });

  it('ajoute un vêtement avec un prix converti en nombre', () => {
    expect(panier.ajouter(hoodie, 'M')).toBe(true);
    expect(panier.lignes()).toEqual([
      { vetementId: 1, nom: 'Hoodie noir', image: 'hoodie-noir.jpg', prix: 49.99, taille: 'M', quantite: 1, stockMax: 2 },
    ]);
  });

  it('ajouter deux fois la même taille augmente la quantité', () => {
    panier.ajouter(hoodie, 'M');
    panier.ajouter(hoodie, 'M');
    expect(panier.lignes().length).toBe(1);
    expect(panier.nombre()).toBe(2);
    expect(panier.total()).toBeCloseTo(99.98);
  });

  it('refuse de dépasser le stock disponible', () => {
    panier.ajouter(hoodie, 'M');
    panier.ajouter(hoodie, 'M');
    expect(panier.ajouter(hoodie, 'M')).toBe(false);
    expect(panier.nombre()).toBe(2);
  });

  it('refuse une taille épuisée', () => {
    expect(panier.ajouter(hoodie, 'L')).toBe(false);
    expect(panier.lignes()).toEqual([]);
  });

  it('les boutons + et − restent entre 1 et le stock', () => {
    panier.ajouter(hoodie, 'M');
    const ligne = () => panier.lignes()[0];

    panier.changerQuantite(ligne(), -1);
    expect(ligne().quantite).toBe(1);

    panier.changerQuantite(ligne(), 1);
    panier.changerQuantite(ligne(), 1);
    expect(ligne().quantite).toBe(2);
  });

  it('retirer et vider', () => {
    panier.ajouter(hoodie, 'M');
    panier.retirer(panier.lignes()[0]);
    expect(panier.lignes()).toEqual([]);

    panier.ajouter(hoodie, 'M');
    panier.vider();
    expect(panier.nombre()).toBe(0);
  });

  it('sauvegarde le panier dans le localStorage', () => {
    panier.ajouter(hoodie, 'M');
    TestBed.tick(); // exécute l'effect de sauvegarde
    expect(JSON.parse(localStorage.getItem('panier')!)[0].nom).toBe('Hoodie noir');
  });
});
