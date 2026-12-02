import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Compte, NouveauCompte, PageUtilisateurs } from '../models/utilisateur';
import { Role } from './auth';

// Appels réservés à l'admin
@Injectable({ providedIn: 'root' })
export class UtilisateurService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/utilisateurs`;

  getAll(filtres: { recherche: string; limit: number; offset: number }): Observable<PageUtilisateurs> {
    let params = new HttpParams().set('limit', filtres.limit).set('offset', filtres.offset);
    if (filtres.recherche) {
      params = params.set('recherche', filtres.recherche);
    }
    return this.http.get<PageUtilisateurs>(this.url, { params });
  }

  create(compte: NouveauCompte): Observable<Compte> {
    return this.http.post<Compte>(this.url, compte);
  }

  changerRole(id: number, role: Role): Observable<Compte> {
    return this.http.patch<Compte>(`${this.url}/${id}/role`, { role });
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
