import { Component, inject, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { LignePanier as Ligne, PanierService } from '../../services/panier';
import { ImageUrlPipe } from '../../pipes/image-url';
import { SelecteurQuantite } from '../selecteur-quantite/selecteur-quantite';

@Component({
  selector: 'app-ligne-panier',
  imports: [CurrencyPipe, ImageUrlPipe, SelecteurQuantite],
  templateUrl: './ligne-panier.html',
  styleUrl: './ligne-panier.scss',
})
export class LignePanier {
  ligne = input.required<Ligne>();
  panier = inject(PanierService);
}
