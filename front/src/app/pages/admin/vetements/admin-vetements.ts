import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged, switchMap, tap } from 'rxjs';
import { VetementService } from '../../../services/vetement';
import { Vetement } from '../../../models/vetement';
import { environment } from '../../../../environments/environment';

const PAR_PAGE = 20;

@Component({
  selector: 'app-admin-vetements',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './admin-vetements.html',
  styleUrl: './admin-vetements.scss',
})
export class AdminVetements {
  private vetementService = inject(VetementService);

  imagesUrl = environment.imagesUrl;
  recherche = new FormControl('', { nonNullable: true });
  page = signal(0);
  erreur = signal('');

  // Incrémenté après une suppression pour recharger la liste
  private version = signal(0);

  private texte = toSignal(
    this.recherche.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      tap(() => this.page.set(0))
    ),
    { initialValue: '' }
  );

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

  nbPages = computed(() => Math.max(1, Math.ceil(this.resultat().total / PAR_PAGE)));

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
