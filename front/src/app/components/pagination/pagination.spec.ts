import { TestBed } from '@angular/core/testing';
import { Pagination } from './pagination';

describe('Pagination', () => {
  // Crée le composant avec une page (à partir de 0) et un nombre de pages, et récupère les pages émises
  const creer = async (page: number, nbPages: number) => {
    const fixture = TestBed.createComponent(Pagination);
    fixture.componentRef.setInput('page', page);
    fixture.componentRef.setInput('nbPages', nbPages);
    await fixture.whenStable();

    const emises: number[] = [];
    fixture.componentInstance.pageChange.subscribe((p) => emises.push(p));
    const html: HTMLElement = fixture.nativeElement;
    return { pagination: fixture.componentInstance, emises, html };
  };

  const bouton = (html: HTMLElement, texte: string) =>
    [...html.querySelectorAll('button')].find((b) => b.textContent!.trim() === texte)!;

  it("n'affiche rien s'il n'y a qu'une page", async () => {
    const { html } = await creer(0, 1);
    expect(html.querySelector('nav')).toBeNull();
  });

  it('affiche 5 numéros autour de la page actuelle', async () => {
    expect((await creer(0, 20)).pagination.numeros()).toEqual([0, 1, 2, 3, 4]);
    expect((await creer(9, 20)).pagination.numeros()).toEqual([7, 8, 9, 10, 11]);
    expect((await creer(19, 20)).pagination.numeros()).toEqual([15, 16, 17, 18, 19]);
    expect((await creer(1, 3)).pagination.numeros()).toEqual([0, 1, 2]);
  });

  it('Premier et Dernier', async () => {
    const { html, emises } = await creer(4, 10);
    bouton(html, '« Premier').click();
    bouton(html, 'Dernier »').click();
    expect(emises).toEqual([0, 9]);
  });

  it('Premier et précédent sont désactivés sur la première page', async () => {
    const { html } = await creer(0, 10);
    expect(bouton(html, '« Premier').disabled).toBe(true);
    expect(bouton(html, '‹').disabled).toBe(true);
    expect(bouton(html, 'Dernier »').disabled).toBe(false);
  });

  it("le champ envoie la page tapée (numérotée à partir de 1)", async () => {
    const { html, emises } = await creer(0, 10);
    const champ = html.querySelector('input')!;
    champ.value = '7';
    bouton(html, 'OK').click();
    expect(emises).toEqual([6]);
  });

  it('le champ ramène un numéro trop grand à la dernière page', async () => {
    const { html, emises } = await creer(0, 10);
    const champ = html.querySelector('input')!;
    champ.value = '99';
    champ.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(emises).toEqual([9]);
    expect(champ.value).toBe('10');
  });

  it("n'émet rien si on clique sur la page déjà affichée", async () => {
    const { html, emises } = await creer(2, 10);
    bouton(html, '3').click();
    expect(emises).toEqual([]);
  });
});
