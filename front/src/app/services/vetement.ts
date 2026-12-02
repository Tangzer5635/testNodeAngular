import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { FiltresVetements, PageVetements, Vetement, VetementSaisie } from '../models/vetement';


@Injectable({ providedIn: 'root' })
export class VetementService{
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/vetements`;

  // Construit ?recherche=...&categorie=...&limit=...&offset=... (sans les filtres vides)
  getAll(filtres: FiltresVetements): Observable<PageVetements> {
    let params = new HttpParams().set('limit', filtres.limit).set('offset', filtres.offset);
    if (filtres.recherche) {
      params = params.set('recherche', filtres.recherche);
    }
    if (filtres.categorie) {
      params = params.set('categorie', filtres.categorie);
    }
    return this.http.get<PageVetements>(this.url, { params });
  }

  getById(id:number): Observable<Vetement> {
    return this.http.get<Vetement>(`${this.url}/${id}`);
  }

  create(vetement: VetementSaisie): Observable<Vetement> {
    return this.http.post<Vetement>(this.url, vetement);
  }

  update(id: number, vetement: VetementSaisie): Observable<Vetement> {
    return this.http.put<Vetement>(`${this.url}/${id}`, vetement);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
