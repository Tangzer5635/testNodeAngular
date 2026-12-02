import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { adminGuard, connecteGuard } from './auth';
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

  it("adminGuard renvoie un client vers l'accueil", () => {
    auth.token.set(jetonDe('client'));
    const resultat = executer(adminGuard) as UrlTree;
    expect(router.serializeUrl(resultat)).toBe('/');
  });

  it('adminGuard laisse passer un admin', () => {
    auth.token.set(jetonDe('admin'));
    expect(executer(adminGuard)).toBe(true);
  });
});
