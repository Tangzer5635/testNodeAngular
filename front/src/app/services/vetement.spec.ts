import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { VetementService } from './vetement';
import { environment } from '../../environments/environment';

describe('VetementService', () => {
  let service: VetementService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(VetementService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it("n'envoie que les filtres remplis", () => {
    service.getAll({ recherche: '', categorie: 'sweats', tri: '', limit: 12, offset: 24 }).subscribe();

    const requete = http.expectOne((r) => r.url === `${environment.apiUrl}/vetements`);
    const params = requete.request.params;
    expect(params.get('categorie')).toBe('sweats');
    expect(params.get('limit')).toBe('12');
    expect(params.get('offset')).toBe('24');
    expect(params.has('recherche')).toBe(false);
    expect(params.has('tri')).toBe(false);
    requete.flush({ vetements: [], total: 0 });
  });

  it('envoie la recherche et le tri', () => {
    service.getAll({ recherche: 'jean', categorie: '', tri: 'prix-asc', limit: 12, offset: 0 }).subscribe();

    const requete = http.expectOne((r) => r.url === `${environment.apiUrl}/vetements`);
    expect(requete.request.params.get('recherche')).toBe('jean');
    expect(requete.request.params.get('tri')).toBe('prix-asc');
    requete.flush({ vetements: [], total: 0 });
  });

  it("envoie la photo dans le champ « image » d'un FormData", () => {
    const fichier = new File(['x'], 'photo.png', { type: 'image/png' });
    let nom = '';
    service.uploadImage(fichier).subscribe((r) => (nom = r.image));

    const requete = http.expectOne(`${environment.apiUrl}/images`);
    expect(requete.request.method).toBe('POST');
    expect((requete.request.body as FormData).get('image')).toBe(fichier);
    requete.flush({ image: 'abc.png' });
    expect(nom).toBe('abc.png');
  });
});
