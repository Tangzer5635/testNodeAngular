import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs';
import { VetementService } from '../../services/vetement';
import { CategorieService } from '../../services/categorie';
import { environment } from '../../../environments/environment';
import { Tri } from '../../models/vetement';

const PAR_PAGE = 12;

@Component({
  selector: 'app-catalogue',
  imports: [CurrencyPipe, RouterLink, ReactiveFormsModule],
  templateUrl: './catalogue.html',
  styleUrl: './catalogue.scss',
})
export class Catalogue {
  private vetementService = inject(VetementService);

  imagesUrl = environment.imagesUrl;
  categories = toSignal(inject(CategorieService).getAll(), { initialValue: [] });

  // Filtres choisis par l'utilisateur
  recherche = new FormControl('', { nonNullable: true });
  categorie = signal('');
  tri = signal<Tri>('');
  page = signal(0);

  // Le texte n'est pris en compte que 300 ms après la dernière frappe
  private texte = toSignal(
    this.recherche.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => this.page.set(0))
    ),
    { initialValue: '' }
  );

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
  pages = computed(() => Array.from({ length: this.nbPages() }, (_, i) => i));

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
