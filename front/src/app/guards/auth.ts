import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService, Role } from '../services/auth';

// Pages réservées aux connectés → sinon page de connexion
export const connecteGuard: CanActivateFn = () =>
  inject(AuthService).estConnecte() || inject(Router).createUrlTree(['/connexion']);

// roleGuard('gestionnaire') : page réservée à ce(s) rôle(s) → sinon catalogue
// (même principe que autoriser(...roles) dans le back : une fonction qui renvoie le guard)
export const roleGuard =
  (...roles: Role[]): CanActivateFn =>
  () => {
    const role = inject(AuthService).utilisateur()?.role;
    return (role !== undefined && roles.includes(role)) || inject(Router).createUrlTree(['/']);
  };
