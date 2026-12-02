import { Component, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { switchMap } from 'rxjs';
import { UtilisateurService } from '../../services/utilisateur';
import { AuthService, LIBELLES_ROLE, Role } from '../../services/auth';
import { Compte } from '../../models/utilisateur';
import { BarreRecherche } from '../../components/barre-recherche/barre-recherche';
import { Pagination } from '../../components/pagination/pagination';

const PAR_PAGE = 20;

@Component({
  selector: 'app-admin-utilisateurs',
  imports: [ReactiveFormsModule, BarreRecherche, Pagination],
  templateUrl: './admin-utilisateurs.html',
  styleUrl: './admin-utilisateurs.scss',
})
export class AdminUtilisateurs {
  private utilisateurService = inject(UtilisateurService);
  private auth = inject(AuthService);

  libelles = LIBELLES_ROLE;
  roles = Object.keys(LIBELLES_ROLE) as Role[];
  monId = computed(() => this.auth.utilisateur()?.sub);

  texte = signal('');
  page = signal(0);
  message = signal('');
  erreur = signal('');
  formulaireOuvert = signal(false);

  // Incrémenté après chaque modification pour recharger la liste
  private version = signal(0);

  private filtres = computed(() => ({
    recherche: this.texte(),
    limit: PAR_PAGE,
    offset: this.page() * PAR_PAGE,
    version: this.version(),
  }));

  resultat = toSignal(
    toObservable(this.filtres).pipe(switchMap((f) => this.utilisateurService.getAll(f))),
    { initialValue: { utilisateurs: [], total: 0 } }
  );

  nbPages = computed(() => Math.ceil(this.resultat().total / PAR_PAGE));

  form = inject(FormBuilder).nonNullable.group({
    nom: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', [Validators.required, Validators.minLength(8)]],
    role: ['client' as Role, Validators.required],
  });

  rechercher(texte: string): void {
    this.texte.set(texte);
    this.page.set(0);
  }

  // Affiche un message de réussite et recharge la liste
  private reussite(message: string): void {
    this.erreur.set('');
    this.message.set(message);
    this.version.update((n) => n + 1);
  }

  private echec(e: { error?: { message?: string } }, parDefaut: string): void {
    this.message.set('');
    this.erreur.set(e.error?.message ?? parDefaut);
  }

  creer(): void {
    this.utilisateurService.create(this.form.getRawValue()).subscribe({
      next: (compte) => {
        this.form.reset();
        this.formulaireOuvert.set(false);
        this.reussite(`Compte ${this.libelles[compte.role].toLowerCase()} créé pour ${compte.email}.`);
      },
      error: (e) => this.echec(e, 'Création impossible'),
    });
  }

  changerRole(compte: Compte, liste: HTMLSelectElement): void {
    const role = liste.value as Role;
    const libelle = this.libelles[role];
    if (!confirm(`Passer ${compte.nom} en ${libelle} ? Il sera déconnecté et devra se reconnecter.`)) {
      liste.value = compte.role; // on remet l'ancien rôle dans la liste
      return;
    }
    this.utilisateurService.changerRole(compte.id, role).subscribe({
      next: () => this.reussite(`${compte.nom} est maintenant ${libelle}. Ses sessions ont été fermées.`),
      error: (e) => {
        liste.value = compte.role;
        this.echec(e, 'Changement de rôle impossible');
      },
    });
  }

  supprimer(compte: Compte): void {
    if (!confirm(`Supprimer le compte de ${compte.nom} (${compte.email}) ? Ses commandes seront aussi supprimées.`)) return;
    this.utilisateurService.remove(compte.id).subscribe({
      next: () => this.reussite(`Compte de ${compte.nom} supprimé.`),
      error: (e) => this.echec(e, 'Suppression impossible'),
    });
  }
}
