import { Component, input } from '@angular/core';
import { LIBELLES_STATUT, Statut } from '../../models/commande';

@Component({
  selector: 'app-statut-commande',
  template: `<span [class]="statut()">{{ libelles[statut()] }}</span>`,
  styleUrl: './statut-commande.scss',
})
export class StatutCommande {
  statut = input.required<Statut>();
  libelles = LIBELLES_STATUT;
}
