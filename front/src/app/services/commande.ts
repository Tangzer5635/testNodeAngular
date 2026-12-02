import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Commande, Statut } from '../models/commande';

@Injectable({ providedIn: 'root' })
export class CommandeService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/commandes`;

  passer(adresse: string, lignes: { vetementId: number; taille: string; quantite: number }[]): Observable<Commande> {
    return this.http.post<Commande>(this.url, { adresse, lignes });
  }

  getMiennes(): Observable<Commande[]> {
    return this.http.get<Commande[]>(`${this.url}/miennes`);
  }

  // Admin
  getAll(): Observable<Commande[]> {
    return this.http.get<Commande[]>(this.url);
  }

  changerStatut(id: number, statut: Statut): Observable<Commande> {
    return this.http.patch<Commande>(`${this.url}/${id}`, { statut });
  }
}
