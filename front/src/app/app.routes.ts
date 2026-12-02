import { Routes } from '@angular/router';
import { Catalogue } from './pages/catalogue/catalogue';
import { Fiche } from './pages/fiche/fiche';
import { Connexion } from './pages/connexion/connexion';
import { Inscription } from './pages/inscription/inscription';
import { Panier } from './pages/panier/panier';
import { MesCommandes } from './pages/mes-commandes/mes-commandes';
import { Gestion } from './pages/gestion/gestion';
import { GestionVetements } from './pages/gestion/vetements/gestion-vetements';
import { VetementForm } from './pages/gestion/vetement-form/vetement-form';
import { GestionCommandes } from './pages/gestion/commandes/gestion-commandes';
import { AdminUtilisateurs } from './pages/admin-utilisateurs/admin-utilisateurs';
import { Vip } from './pages/vip/vip';
import { connecteGuard, roleGuard } from './guards/auth';

export const routes: Routes = [
  { path: '', component: Catalogue },
  { path: 'vetements/:id', component: Fiche },
  { path: 'connexion', component: Connexion },
  { path: 'inscription', component: Inscription },
  { path: 'panier', component: Panier },
  { path: 'mes-commandes', component: MesCommandes, canActivate: [connecteGuard] },

  // Gestionnaire : vêtements, stocks, photos et commandes
  {
    path: 'gestion',
    component: Gestion,
    canActivate: [roleGuard('gestionnaire')],
    children: [
      { path: '', redirectTo: 'vetements', pathMatch: 'full' },
      { path: 'vetements', component: GestionVetements },
      { path: 'vetements/nouveau', component: VetementForm },
      { path: 'vetements/:id', component: VetementForm },
      { path: 'commandes', component: GestionCommandes },
    ],
  },

  // Admin : comptes et rôles
  { path: 'admin', component: AdminUtilisateurs, canActivate: [roleGuard('admin')] },

  // VIP : collection réservée
  { path: 'vip', component: Vip, canActivate: [roleGuard('vip')] },

  { path: '**', redirectTo: '' },
];
