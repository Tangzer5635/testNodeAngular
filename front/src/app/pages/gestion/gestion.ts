import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

// Mise en page commune de la gestion : titre + onglets, la page choisie s'affiche dans le router-outlet
@Component({
  selector: 'app-gestion',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  templateUrl: './gestion.html',
  styleUrl: './gestion.scss',
})
export class Gestion {}
