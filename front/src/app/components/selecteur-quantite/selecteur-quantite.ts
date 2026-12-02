import { Component, input, output } from '@angular/core';

// − quantité +, entre 1 et max
@Component({
  selector: 'app-selecteur-quantite',
  template: `
    <button class="contour" [disabled]="quantite() <= 1" (click)="changer.emit(-1)">−</button>
    <span>{{ quantite() }}</span>
    <button class="contour" [disabled]="quantite() >= max()" (click)="changer.emit(1)">+</button>
  `,
  styleUrl: './selecteur-quantite.scss',
})
export class SelecteurQuantite {
  quantite = input.required<number>();
  max = input(Infinity);
  changer = output<number>();
}
