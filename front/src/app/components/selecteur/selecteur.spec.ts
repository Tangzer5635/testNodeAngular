import { TestBed } from '@angular/core/testing';
import { Selecteur } from './selecteur';

describe('Selecteur', () => {
  it('marque le bouton choisi, désactive les options épuisées et émet le choix', async () => {
    const fixture = TestBed.createComponent(Selecteur);
    fixture.componentRef.setInput('options', [
      { valeur: 'S', libelle: 'S' },
      { valeur: 'M', libelle: 'M' },
      { valeur: 'L', libelle: 'L', desactive: true },
    ]);
    fixture.componentRef.setInput('valeur', 'M');
    await fixture.whenStable();

    const choix: string[] = [];
    fixture.componentInstance.valeurChange.subscribe((v) => choix.push(v));
    const [s, m, l] = fixture.nativeElement.querySelectorAll('button') as NodeListOf<HTMLButtonElement>;

    expect(m.classList.contains('active')).toBe(true);
    expect(s.classList.contains('active')).toBe(false);
    expect(l.disabled).toBe(true);

    s.click();
    expect(choix).toEqual(['S']);
  });
});
