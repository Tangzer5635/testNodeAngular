import { ImageUrlPipe } from './image-url';
import { environment } from '../../environments/environment';

describe('ImageUrlPipe', () => {
  const pipe = new ImageUrlPipe();

  it("construit l'adresse complète de l'image", () => {
    expect(pipe.transform('hoodie-noir.jpg')).toBe(`${environment.imagesUrl}/hoodie-noir.jpg`);
  });

  it('renvoie une chaîne vide sans image', () => {
    expect(pipe.transform(null)).toBe('');
  });
});
