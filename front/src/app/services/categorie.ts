import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Categorie } from '../models/categorie';

@Injectable({ providedIn: 'root' })
export class CategorieService {
  private http = inject(HttpClient);
  private url = `${environment.apiUrl}/categories`;

  getAll(): Observable<Categorie[]> {
    return this.http.get<Categorie[]>(this.url);
  }
}