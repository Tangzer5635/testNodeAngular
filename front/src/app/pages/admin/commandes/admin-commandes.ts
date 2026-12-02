import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { CommandeService } from '../../../services/commande';
import { Commande, LIBELLES_STATUT, Statut } from '../../../models/commande';

@Component({
  selector: 'app-admin-commandes',
  imports: [CurrencyPipe, DatePipe],
  templateUrl: './admin-commandes.html',
  styleUrl: './admin-commandes.scss',
})
export class AdminCommandes {
  private commandeService = inject(CommandeService);

  libelles = LIBELLES_STATUT;
  statuts = Object.keys(LIBELLES_STATUT) as Statut[];
  filtre = signal<Statut | ''>('');
  erreur = signal('');

  // Incrémenté après un changement de statut pour recharger la liste
  private version = signal(0);

  commandes = toSignal(toObservable(this.version).pipe(switchMap(() => this.commandeService.getAll())));

  commandesFiltrees = computed(() => {
    const liste = this.commandes() ?? [];
    const filtre = this.filtre();
    return filtre ? liste.filter((c) => c.statut === filtre) : liste;
  });

  changerStatut(c: Commande, statut: Statut): void {
    if (statut === 'annulee' && !confirm(`Annuler la commande n°${c.id} ? Les articles seront remis en stock.`)) return;
    this.commandeService.changerStatut(c.id, statut).subscribe({
      next: () => this.version.update((n) => n + 1),
      error: (e) => this.erreur.set(e.error?.message ?? 'Modification impossible'),
    });
  }
}
