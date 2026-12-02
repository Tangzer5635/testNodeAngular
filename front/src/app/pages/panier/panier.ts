import { Component, inject, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PanierService } from '../../services/panier';
import { CommandeService } from '../../services/commande';
import { AuthService } from '../../services/auth';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-panier',
  imports: [CurrencyPipe, ReactiveFormsModule, RouterLink],
  templateUrl: './panier.html',
  styleUrl: './panier.scss',
})
export class Panier {
  panier = inject(PanierService);
  auth = inject(AuthService);
  private commandeService = inject(CommandeService);
  private router = inject(Router);

  imagesUrl = environment.imagesUrl;
  adresse = new FormControl('', { nonNullable: true, validators: Validators.required });
  erreur = signal('');

  commander(): void {
    const lignes = this.panier.lignes().map(({ vetementId, taille, quantite }) => ({ vetementId, taille, quantite }));
    this.commandeService.passer(this.adresse.value, lignes).subscribe({
      next: () => {
        this.panier.vider();
        this.router.navigate(['/mes-commandes']);
      },
      error: (e) => this.erreur.set(e.error?.message ?? 'Commande impossible'),
    });
  }
}