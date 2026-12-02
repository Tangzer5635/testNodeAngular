import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth';
import { environment } from '../../environments/environment';
import { fauxJeton, jetonDe } from '../testing/faux-jeton';

describe('AuthService', () => {
  let auth: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    auth = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it("n'est pas connecté sans jeton", () => {
    expect(auth.estConnecte()).toBe(false);
    expect(auth.estAdmin()).toBe(false);
  });

  it('lit le nom (avec accents) et le rôle dans le jeton', () => {
    auth.token.set(jetonDe('admin', 'Léa Hélène'));
    expect(auth.utilisateur()?.nom).toBe('Léa Hélène');
    expect(auth.estConnecte()).toBe(true);
    expect(auth.estAdmin()).toBe(true);
  });

  it('un jeton expiré compte comme déconnecté', () => {
    auth.token.set(fauxJeton({ sub: 1, role: 'admin', exp: Math.floor(Date.now() / 1000) - 10 }));
    expect(auth.estConnecte()).toBe(false);
  });

  it('login enregistre le jeton renvoyé par l\'API', () => {
    const jeton = jetonDe('client');
    auth.login('lea@test.fr', 'secret').subscribe();

    const requete = http.expectOne(`${environment.apiUrl}/auth/login`);
    expect(requete.request.body).toEqual({ email: 'lea@test.fr', motDePasse: 'secret' });
    requete.flush({ token: jeton });

    expect(auth.token()).toBe(jeton);
    expect(localStorage.getItem('token')).toBe(jeton);
  });

  it('oublier efface le jeton', () => {
    localStorage.setItem('token', 'x');
    auth.token.set('x');
    auth.oublier();
    expect(auth.token()).toBeNull();
    expect(localStorage.getItem('token')).toBeNull();
  });
});
