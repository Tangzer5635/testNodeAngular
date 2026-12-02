import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export type Role = 'client' | 'vip' | 'gestionnaire' | 'admin';

// Texte affiché pour chaque rôle (l'ordre sert aussi pour les listes déroulantes)
export const LIBELLES_ROLE: Record<Role, string> = {
  client: 'Client',
  vip: 'VIP',
  gestionnaire: 'Gestionnaire',
  admin: 'Admin',
};

export interface Utilisateur {
  sub: number;
  email: string;
  nom: string;
  role: Role;
  exp: number;
}

interface ReponseToken {
  token: string;
}

const CLE = 'token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private url = `${environment.apiUrl}/auth`;

  token = signal<string | null>(localStorage.getItem(CLE));

  // Le contenu du jeton (nom, rôle…), recalculé à chaque changement de token
  utilisateur = computed(() => {
    const token = this.token();
    if (!token) return null;
    const contenu = lireJeton(token);
    return contenu.exp * 1000 > Date.now() ? contenu : null;
  });

  estConnecte = computed(() => this.utilisateur() !== null);
  estAdmin = computed(() => this.utilisateur()?.role === 'admin');
  estGestionnaire = computed(() => this.utilisateur()?.role === 'gestionnaire');
  estVip = computed(() => this.utilisateur()?.role === 'vip');

  login(email: string, motDePasse: string): Observable<ReponseToken> {
    return this.http
      .post<ReponseToken>(`${this.url}/login`, { email, motDePasse })
      .pipe(tap((r) => this.enregistrer(r.token)));
  }

  inscription(nom: string, email: string, motDePasse: string): Observable<ReponseToken> {
    return this.http
      .post<ReponseToken>(`${this.url}/inscription`, { nom, email, motDePasse })
      .pipe(tap((r) => this.enregistrer(r.token)));
  }

  logout(): void {
    this.http.post(`${this.url}/logout`, {}).subscribe({ error: () => {} });
    this.oublier();
    this.router.navigate(['/']);
  }

  oublier(): void {
    localStorage.removeItem(CLE);
    this.token.set(null);
  }

  private enregistrer(token: string): void {
    localStorage.setItem(CLE, token);
    this.token.set(token);
  }
}

// Un JWT = entete.contenu.signature : on décode la partie du milieu (base64url)
function lireJeton(token: string): Utilisateur {
  const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const octets = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(octets));
}