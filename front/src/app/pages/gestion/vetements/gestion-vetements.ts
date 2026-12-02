import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { VetementService } from '../../../services/vetement';
import { Vetement } from '../../../models/vetement';
import { ImageUrlPipe } from '../../../pipes/image-url';
import { BarreRecherche } from '../../../components/barre-recherche/barre-recherche';
import { Pagination } from '../../../components/pagination/pagination';

const PAR_PAGE = 20;

@Component({
  selector: 'app-gestion-vetements',
  imports: [CurrencyPipe, RouterLink, ImageUrlPipe, BarreRecherche, Pagination],
  templateUrl: './gestion-vetements.html',
  styleUrl: './gestion-vetements.scss',
})
export class GestionVetements {
  private vetementService = inject(VetementService);

  texte = signal('');
  page = signal(0);
  erreur = signal('');

  // Incrémenté après une suppression pour recharger la liste
  private version = signal(0);

  private filtres = computed(() => ({
    recherche: this.texte(),
    categorie: '',
    tri: '' as const,
    limit: PAR_PAGE,
    offset: this.page() * PAR_PAGE,
    version: this.version(),
  }));

  resultat = toSignal(
    toObservable(this.filtres).pipe(switchMap((f) => this.vetementService.getAll(f))),
    { initialValue: { vetements: [], total: 0 } }
  );

  nbPages = computed(() => Math.ceil(this.resultat().total / PAR_PAGE));

  rechercher(texte: string): void {
    this.texte.set(texte);
    this.page.set(0);
  }

  stockTotal(v: Vetement): number {
    return v.stocks.reduce((total, s) => total + s.quantite, 0);
  }

  supprimer(v: Vetement): void {
    if (!confirm(`Supprimer « ${v.nom} » ?`)) return;
    this.vetementService.remove(v.id).subscribe({
      next: () => this.version.update((n) => n + 1),
      error: (e) => this.erreur.set(e.error?.message ?? 'Suppression impossible'),
    });
  }
}
