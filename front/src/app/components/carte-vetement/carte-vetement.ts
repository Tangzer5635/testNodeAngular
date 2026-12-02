import { Component, input } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Vetement } from '../../models/vetement';
import { ImageUrlPipe } from '../../pipes/image-url';

@Component({
  selector: 'app-carte-vetement',
  imports: [CurrencyPipe, RouterLink, ImageUrlPipe],
  templateUrl: './carte-vetement.html',
  styleUrl: './carte-vetement.scss',
})
export class CarteVetement {
  vetement = input.required<Vetement>();
}
