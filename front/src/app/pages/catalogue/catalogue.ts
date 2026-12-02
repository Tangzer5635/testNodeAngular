import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { VetementService } from '../../services/vetement';
import { CategorieService } from '../../services/categorie';
import { Tri } from '../../models/vetement';
import { BarreRecherche } from '../../components/barre-recherche/barre-recherche';
import { Option, Selecteur } from '../../components/selecteur/selecteur';
import { CarteVetement } from '../../components/carte-vetement/carte-vetement';
import { Pagination } from '../../components/pagination/pagination';

const PAR_PAGE = 12;

@Component({
  selector: 'app-catalogue',
  imports: [BarreRecherche, Selecteur, CarteVetement, Pagination],
  templateUrl: './catalogue.html',
  styleUrl: './catalogue.scss',
})
export class Catalogue {
  private vetementService = inject(VetementService);
  private categories = toSignal(inject(CategorieService).getAll(), { initialValue: [] });

  // Boutons de catégories : « Tout » puis une par catégorie
  optionsCategories = computed<Option[]>(() => [
    { valeur: '', libelle: 'Tout' },
    ...this.categories().map((c) => ({ valeur: c.nom, libelle: c.nom })),
  ]);

  // Filtres choisis par l'utilisateur
  texte = signal('');
  categorie = signal('');
  tri = signal<Tri>('');
  page = signal(0);

  // Dès qu'un filtre change, on rappelle l'API (switchMap annule la requête précédente)
  private filtres = computed(() => ({
    recherche: this.texte(),
    categorie: this.categorie(),
    tri: this.tri(),
    limit: PAR_PAGE,
    offset: this.page() * PAR_PAGE,
  }));

  resultat = toSignal(
    toObservable(this.filtres).pipe(switchMap((f) => this.vetementService.getAll(f))),
    { initialValue: { vetements: [], total: 0 } }
  );

  nbPages = computed(() => Math.ceil(this.resultat().total / PAR_PAGE));

  // Changer un filtre ramène à la première page
  rechercher(texte: string): void {
    this.texte.set(texte);
    this.page.set(0);
  }

  choisirCategorie(nom: string): void {
    this.categorie.set(nom);
    this.page.set(0);
  }

  choisirTri(tri: Tri): void {
    this.tri.set(tri);
    this.page.set(0);
  }

  allerA(page: number): void {
    this.page.set(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
