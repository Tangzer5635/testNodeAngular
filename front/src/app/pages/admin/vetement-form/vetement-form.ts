import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { VetementService } from '../../../services/vetement';
import { CategorieService } from '../../../services/categorie';
import { VetementSaisie } from '../../../models/vetement';
import { environment } from '../../../../environments/environment';

// Sert à la fois pour créer (/admin/vetements/nouveau) et modifier (/admin/vetements/12)
@Component({
  selector: 'app-vetement-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './vetement-form.html',
  styleUrl: './vetement-form.scss',
})
export class VetementForm {
  private vetementService = inject(VetementService);
  private router = inject(Router);
  private fb = inject(FormBuilder).nonNullable;

  // null si on crée un nouveau vêtement ("nouveau" n'est pas un nombre)
  id = Number(inject(ActivatedRoute).snapshot.paramMap.get('id')) || null;

  imagesUrl = environment.imagesUrl;
  categories = toSignal(inject(CategorieService).getAll(), { initialValue: [] });
  charge = signal(false);
  envoiImage = signal(false);
  erreur = signal('');

  tailles = this.fb.array(['XS', 'S', 'M', 'L', 'XL'].map((t) => this.ligneTaille(t, 0)));

  form = this.fb.group({
    nom: ['', Validators.required],
    categorie: ['', Validators.required],
    prix: [0, [Validators.required, Validators.min(0)]],
    image: [''],
    description: [''],
    tailles: this.tailles,
  });

  constructor() {
    // En modification : on remplit le formulaire avec le vêtement existant
    if (this.id) {
      this.vetementService.getById(this.id).subscribe((v) => {
        this.tailles.clear();
        for (const s of v.stocks) {
          this.tailles.push(this.ligneTaille(s.taille, s.quantite));
        }
        this.form.patchValue({
          nom: v.nom,
          categorie: v.categorie.nom,
          prix: Number(v.prix),
          image: v.image ?? '',
          description: v.description ?? '',
        });
        this.charge.set(true);
      });
    }
  }

  ligneTaille(taille: string, stock: number) {
    return this.fb.group({
      taille: [taille, Validators.required],
      stock: [stock, [Validators.required, Validators.min(0)]],
    });
  }

  // Envoie la photo choisie dès la sélection, puis garde le nom du fichier dans le formulaire
  envoyerImage(event: Event): void {
    const fichier = (event.target as HTMLInputElement).files?.[0];
    if (!fichier) return;

    this.erreur.set('');
    this.envoiImage.set(true);
    this.vetementService.uploadImage(fichier).subscribe({
      next: ({ image }) => {
        this.form.controls.image.setValue(image);
        this.envoiImage.set(false);
      },
      error: (e) => {
        this.erreur.set(e.error?.message ?? "Envoi de l'image impossible");
        this.envoiImage.set(false);
      },
    });
  }

  ajouterTaille(): void {
    this.tailles.push(this.ligneTaille('', 0));
  }

  retirerTaille(index: number): void {
    this.tailles.removeAt(index);
  }

  enregistrer(): void {
    const { description, image, ...reste } = this.form.getRawValue();
    const vetement: VetementSaisie = { ...reste, description: description || null, image: image || null };

    const requete = this.id
      ? this.vetementService.update(this.id, vetement)
      : this.vetementService.create(vetement);

    requete.subscribe({
      next: () => this.router.navigate(['/admin/vetements']),
      error: (e) => this.erreur.set(e.error?.message ?? 'Enregistrement impossible'),
    });
  }
}
