import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router, provideRouter } from '@angular/router';
import { authInterceptor } from './auth-interceptor';
import { AuthService } from '../services/auth';
import { jetonDe } from '../testing/faux-jeton';

describe('authInterceptor', () => {
  let http: HttpClient;
  let controle: HttpTestingController;
  let auth: AuthService;
  let router: Router;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(), provideRouter([])],
    });
    http = TestBed.inject(HttpClient);
    controle = TestBed.inject(HttpTestingController);
    auth = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    vi.spyOn(router, 'navigate').mockResolvedValue(true);
  });

  afterEach(() => controle.verify());

  it("ajoute l'en-tête Authorization quand on est connecté", () => {
    const jeton = jetonDe('client');
    auth.token.set(jeton);

    http.get('/api/commandes/miennes').subscribe();
    expect(controle.expectOne('/api/commandes/miennes').request.headers.get('Authorization')).toBe(`Bearer ${jeton}`);
  });

  it("n'ajoute rien quand on n'est pas connecté", () => {
    http.get('/api/vetements').subscribe();
    expect(controle.expectOne('/api/vetements').request.headers.has('Authorization')).toBe(false);
  });

  it('jeton tué par le back (401) : déconnecte et renvoie vers /connexion', () => {
    auth.token.set(jetonDe('client'));

    http.get('/api/commandes/miennes').subscribe({ error: () => {} });
    controle.expectOne('/api/commandes/miennes').flush({ message: 'Session expirée' }, { status: 401, statusText: 'Unauthorized' });

    expect(auth.token()).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/connexion']);
  });

  it('mauvais mot de passe (401 sans jeton) : pas de redirection', () => {
    http.post('/api/auth/login', {}).subscribe({ error: () => {} });
    controle.expectOne('/api/auth/login').flush({ message: 'Email ou mot de passe incorrect' }, { status: 401, statusText: 'Unauthorized' });

    expect(router.navigate).not.toHaveBeenCalled();
  });
});
