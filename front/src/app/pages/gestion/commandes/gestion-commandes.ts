import { Component, computed, inject, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { CommandeService } from '../../../services/commande';
import { Commande, LIBELLES_STATUT, Statut } from '../../../models/commande';
import { CarteCommande } from '../../../components/carte-commande/carte-commande';
import { Option, Selecteur } from '../../../components/selecteur/selecteur';

@Component({
  selector: 'app-gestion-commandes',
  imports: [CarteCommande, Selecteur],
  templateUrl: './gestion-commandes.html',
  styleUrl: './gestion-commandes.scss',
})
export class GestionCommandes {
  private commandeService = inject(CommandeService);

  // « Toutes » puis un bouton par statut
  optionsStatut: Option[] = [
    { valeur: '', libelle: 'Toutes' },
    ...Object.entries(LIBELLES_STATUT).map(([valeur, libelle]) => ({ valeur, libelle })),
  ];
  filtre = signal('');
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
