import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { CommandeService } from '../../services/commande';
import { CarteCommande } from '../../components/carte-commande/carte-commande';

@Component({
  selector: 'app-mes-commandes',
  imports: [RouterLink, CarteCommande],
  templateUrl: './mes-commandes.html',
})
export class MesCommandes {
  commandes = toSignal(inject(CommandeService).getMiennes());
}
