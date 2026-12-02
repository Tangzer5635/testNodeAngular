import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { VetementService } from '../../services/vetement';
import { CarteVetement } from '../../components/carte-vetement/carte-vetement';
import { Pagination } from '../../components/pagination/pagination';

const PAR_PAGE = 12;

// Collection réservée aux VIP : l'API renvoie 403 à tous les autres rôles
@Component({
  selector: 'app-vip',
  imports: [CarteVetement, Pagination],
  templateUrl: './vip.html',
  styleUrl: './vip.scss',
})
export class Vip {
  private vetementService = inject(VetementService);

  page = signal(0);

  private filtres = computed(() => ({
    recherche: '',
    categorie: 'vip',
    tri: '' as const,
    limit: PAR_PAGE,
    offset: this.page() * PAR_PAGE,
  }));

  resultat = toSignal(
    toObservable(this.filtres).pipe(switchMap((f) => this.vetementService.getAll(f))),
    { initialValue: { vetements: [], total: 0 } }
  );

  nbPages = computed(() => Math.ceil(this.resultat().total / PAR_PAGE));

  allerA(page: number): void {
    this.page.set(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
