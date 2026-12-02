import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { VetementService } from '../../services/vetement';
import { environment } from '../../../environments/environment';
import { PanierService } from '../../services/panier';
import { Vetement } from '../../models/vetement';

@Component({
  selector: 'app-fiche',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './fiche.html',
  styleUrl: './fiche.scss',
})
export class Fiche {
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  vetement = toSignal(inject(VetementService).getById(this.id));
  imagesUrl = environment.imagesUrl;

  panier = inject(PanierService);
  tailleChoisie = signal<string | null>(null);
  ajoute = signal(false);

  ajouter(v: Vetement): void {
    this.panier.ajouter(v, this.tailleChoisie()!);
    this.ajoute.set(true);
  }
}