import { Component, input } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { Commande } from '../../models/commande';
import { StatutCommande } from '../statut-commande/statut-commande';

// Le contenu placé entre les balises (boutons de l'admin…) s'affiche en bas de la carte
@Component({
  selector: 'app-carte-commande',
  imports: [CurrencyPipe, DatePipe, StatutCommande],
  templateUrl: './carte-commande.html',
  styleUrl: './carte-commande.scss',
})
export class CarteCommande {
  commande = input.required<Commande>();
  afficherClient = input(false);
}
