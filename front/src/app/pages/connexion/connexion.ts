import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-connexion',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './connexion.html',
  styleUrl: './connexion.scss',
})
export class Connexion {
  private auth = inject(AuthService);
  private router = inject(Router);

  form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required],
  });
  erreur = signal('');

  // Chaque rôle arrive sur sa page après la connexion
  private pageDAccueil(): string {
    if (this.auth.estAdmin()) return '/admin';
    if (this.auth.estGestionnaire()) return '/gestion';
    if (this.auth.estVip()) return '/vip';
    return '/';
  }

  valider(): void {
    const { email, motDePasse } = this.form.getRawValue();
    this.auth.login(email, motDePasse).subscribe({
      next: () => this.router.navigate([this.pageDAccueil()]),
      error: (e) => this.erreur.set(e.error?.message ?? 'Connexion impossible'),
    });
  }
}