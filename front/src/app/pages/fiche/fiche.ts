import { Component, computed, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { VetementService } from '../../services/vetement';
import { PanierService } from '../../services/panier';
import { Vetement } from '../../models/vetement';
import { ImageUrlPipe } from '../../pipes/image-url';
import { Option, Selecteur } from '../../components/selecteur/selecteur';

@Component({
  selector: 'app-fiche',
  imports: [CurrencyPipe, RouterLink, ImageUrlPipe, Selecteur],
  templateUrl: './fiche.html',
  styleUrl: './fiche.scss',
})
export class Fiche {
  private id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id'));

  vetement = toSignal(inject(VetementService).getById(this.id));

  // Un bouton par taille, désactivé si elle est épuisée
  optionsTailles = computed<Option[]>(() =>
    (this.vetement()?.stocks ?? []).map((s) => ({ valeur: s.taille, libelle: s.taille, desactive: s.quantite === 0 }))
  );

  panier = inject(PanierService);
  tailleChoisie = signal<string | null>(null);
  ajoute = signal(false);
  stockAtteint = signal(false);

  choisirTaille(taille: string): void {
    this.tailleChoisie.set(taille);
    this.ajoute.set(false);
    this.stockAtteint.set(false);
  }

  ajouter(v: Vetement): void {
    const ok = this.panier.ajouter(v, this.tailleChoisie()!);
    this.ajoute.set(ok);
    this.stockAtteint.set(!ok);
  }
}