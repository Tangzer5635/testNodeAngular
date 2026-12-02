import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

// Pages réservées aux connectés → sinon page de connexion
export const connecteGuard: CanActivateFn = () =>
  inject(AuthService).estConnecte() || inject(Router).createUrlTree(['/connexion']);

// Pages réservées aux admins → sinon catalogue
export const adminGuard: CanActivateFn = () =>
  inject(AuthService).estAdmin() || inject(Router).createUrlTree(['/']);