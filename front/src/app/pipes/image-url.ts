import { Pipe, PipeTransform } from '@angular/core';
import { environment } from '../../environments/environment';

// {{ 'hoodie-noir.jpg' | imageUrl }} -> http://localhost:3000/images/hoodie-noir.jpg
@Pipe({ name: 'imageUrl' })
export class ImageUrlPipe implements PipeTransform {
  transform(fichier: string | null): string {
    return fichier ? `${environment.imagesUrl}/${fichier}` : '';
  }
}
