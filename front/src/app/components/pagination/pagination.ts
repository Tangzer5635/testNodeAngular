import { Component, computed, input, output } from '@angular/core';

const NB_NUMEROS = 5;

// Pages numérotées à partir de 0 dans le code, affichées à partir de 1
@Component({
  selector: 'app-pagination',
  templateUrl: './pagination.html',
  styleUrl: './pagination.scss',
})
export class Pagination {
  page = input.required<number>();
  nbPages = input.required<number>();
  pageChange = output<number>();

  // Jusqu'à 5 numéros autour de la page actuelle
  numeros = computed(() => {
    const debut = Math.min(Math.max(this.page() - 2, 0), Math.max(this.nbPages() - NB_NUMEROS, 0));
    const fin = Math.min(debut + NB_NUMEROS, this.nbPages());
    return Array.from({ length: fin - debut }, (_, i) => debut + i);
  });

  aller(page: number): void {
    const cible = Math.min(Math.max(page, 0), this.nbPages() - 1);
    if (cible !== this.page()) {
      this.pageChange.emit(cible);
    }
  }

  // Champ « aller à la page » : on tape un numéro (à partir de 1) puis Entrée ou OK
  allerSaisie(champ: HTMLInputElement): void {
    const numero = champ.valueAsNumber;
    if (Number.isInteger(numero)) {
      this.aller(numero - 1);
    }
    champ.value = String(Math.min(Math.max(numero || 1, 1), this.nbPages()));
  }
}
