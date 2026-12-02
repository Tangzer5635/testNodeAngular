import { Component, inject } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommandeService } from '../../services/commande';
import { LIBELLES_STATUT } from '../../models/commande';

@Component({
  selector: 'app-mes-commandes',
  imports: [CurrencyPipe, DatePipe, RouterLink],
  templateUrl: './mes-commandes.html',
})
export class MesCommandes {
  commandes = toSignal(inject(CommandeService).getMiennes());
  libelles = LIBELLES_STATUT;
}
