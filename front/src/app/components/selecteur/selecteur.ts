import { Component, input, output } from '@angular/core';

export interface Option {
  valeur: string;
  libelle: string;
  desactive?: boolean;
}

// Une rangée de boutons dont un seul est sélectionné (catégories, tailles, statuts…)
@Component({
  selector: 'app-selecteur',
  templateUrl: './selecteur.html',
  styleUrl: './selecteur.scss',
})
export class Selecteur {
  options = input.required<Option[]>();
  valeur = input<string | null>(null);
  valeurChange = output<string>();
}
