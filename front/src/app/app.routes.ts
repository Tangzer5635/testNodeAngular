import { Routes } from '@angular/router';
import { Catalogue } from './pages/catalogue/catalogue';
import { Fiche } from './pages/fiche/fiche';
import { Connexion } from './pages/connexion/connexion';
import { Inscription } from './pages/inscription/inscription';
import { Panier } from './pages/panier/panier';
import { MesCommandes } from './pages/mes-commandes/mes-commandes';
import { Admin } from './pages/admin/admin';
import { AdminVetements } from './pages/admin/vetements/admin-vetements';
import { VetementForm } from './pages/admin/vetement-form/vetement-form';
import { AdminCommandes } from './pages/admin/commandes/admin-commandes';
import { adminGuard, connecteGuard } from './guards/auth';

export const routes: Routes = [
  { path: '', component: Catalogue },
  { path: 'vetements/:id', component: Fiche },
  { path: 'connexion', component: Connexion },
  { path: 'inscription', component: Inscription },
  { path: 'panier', component: Panier },
  { path: 'mes-commandes', component: MesCommandes, canActivate: [connecteGuard] },
  {
    path: 'admin',
    component: Admin,
    canActivate: [adminGuard],
    children: [
      { path: '', redirectTo: 'vetements', pathMatch: 'full' },
      { path: 'vetements', component: AdminVetements },
      { path: 'vetements/nouveau', component: VetementForm },
      { path: 'vetements/:id', component: VetementForm },
      { path: 'commandes', component: AdminCommandes },
    ],
  },
  { path: '**', redirectTo: '' },
];
