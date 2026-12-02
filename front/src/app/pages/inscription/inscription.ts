import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-inscription',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './inscription.html',
  styleUrl: './inscription.scss',
})
export class Inscription {
  private auth = inject(AuthService);
  private router = inject(Router);

  form = inject(FormBuilder).nonNullable.group({
    nom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
  });
  erreur = signal('');

  valider(): void {
    const { nom, email, motDePasse } = this.form.getRawValue();
    this.auth.inscription(nom, email, motDePasse).subscribe({
      next: () => this.router.navigate(['/']),
      error: (e) => this.erreur.set(e.error?.message ?? 'Inscription impossible'),
    });
  }
}