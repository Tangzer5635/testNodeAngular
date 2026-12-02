import { Component } from '@angular/core';

// Collection réservée aux VIP — remplie à l'étape 7
@Component({
  selector: 'app-vip',
  template: `
    <div class="page">
      <h1>Collection VIP</h1>
      <p class="etiquette">Bientôt : les pièces réservées aux membres VIP.</p>
    </div>
  `,
})
export class Vip {}
