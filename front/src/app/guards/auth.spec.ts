import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { connecteGuard, roleGuard } from './auth';
import { AuthService } from '../services/auth';
import { jetonDe } from '../testing/faux-jeton';

describe('guards', () => {
  let auth: AuthService;
  let router: Router;

  // Exécute un guard comme le ferait le routeur
  const executer = (guard: typeof connecteGuard) =>
    TestBed.runInInjectionContext(() => guard({} as ActivatedRouteSnapshot, {} as RouterStateSnapshot));

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideRouter([])] });
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  it('connecteGuard renvoie vers /connexion si on est déconnecté', () => {
    const resultat = executer(connecteGuard) as UrlTree;
    expect(router.serializeUrl(resultat)).toBe('/connexion');
  });

  it('connecteGuard laisse passer un utilisateur connecté', () => {
    auth.token.set(jetonDe('client'));
    expect(executer(connecteGuard)).toBe(true);
  });

  it("roleGuard('admin') renvoie un client vers l'accueil", () => {
    auth.token.set(jetonDe('client'));
    const resultat = executer(roleGuard('admin')) as UrlTree;
    expect(router.serializeUrl(resultat)).toBe('/');
  });

  it("roleGuard('admin') renvoie un gestionnaire vers l'accueil", () => {
    auth.token.set(jetonDe('gestionnaire'));
    const resultat = executer(roleGuard('admin')) as UrlTree;
    expect(router.serializeUrl(resultat)).toBe('/');
  });

  it("roleGuard renvoie un visiteur non connecté vers l'accueil", () => {
    const resultat = executer(roleGuard('vip')) as UrlTree;
    expect(router.serializeUrl(resultat)).toBe('/');
  });

  it('roleGuard laisse passer le bon rôle', () => {
    auth.token.set(jetonDe('admin'));
    expect(executer(roleGuard('admin'))).toBe(true);
    auth.token.set(jetonDe('gestionnaire'));
    expect(executer(roleGuard('gestionnaire'))).toBe(true);
    auth.token.set(jetonDe('vip'));
    expect(executer(roleGuard('vip'))).toBe(true);
  });
});
