import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Vetement } from '../models/vetement';


@Injectable({ providedIn: 'root' })
export class VetementService{
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/vetements`;

  getAll(): Observable<Vetement[]> {
    return this.http.get<Vetement[]>(this.url);
  }

  getById(id:number): Observable<Vetement> {
    return this.http.get<Vetement>(`${this.url}/${id}`);
  }
}