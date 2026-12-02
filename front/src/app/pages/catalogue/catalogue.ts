import { Component, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { VetementService } from '../../services/vetement';
import { environment } from '../../../environments/environment';
import { RouterLink} from '@angular/router'

@Component({
  selector: 'app-catalogue',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './catalogue.html',
  styleUrl: './catalogue.scss',
})
export class Catalogue {
  private vetementService = inject(VetementService);

  vetements = toSignal(this.vetementService.getAll(), { initialValue: [] });
  imagesUrl = environment.imagesUrl;
}