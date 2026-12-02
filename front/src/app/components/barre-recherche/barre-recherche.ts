import { Component, input } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs';

// Émet le texte tapé 300 ms après la dernière frappe
@Component({
  selector: 'app-barre-recherche',
  imports: [ReactiveFormsModule],
  template: `<input type="search" [placeholder]="placeholder()" [formControl]="champ" />`,
  styles: `
    :host { display: block; }
    input { width: 100%; }
  `,
})
export class BarreRecherche {
  placeholder = input('Rechercher…');

  champ = new FormControl('', { nonNullable: true });
  recherche = outputFromObservable(this.champ.valueChanges.pipe(debounceTime(300), distinctUntilChanged()));
}
