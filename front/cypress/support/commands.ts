// Commandes maison utilisables dans tous les tests : cy.simulerApi(), cy.visiterEn('vip', '/vip')

export type Role = 'client' | 'vip' | 'gestionnaire' | 'admin';

// Le front ne vérifie jamais la signature du jeton : il lit juste son contenu (nom, rôle, expiration)
const base64url = (texte: string) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(texte)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

export const fauxJeton = (role: Role, nom = `Compte ${role}`) =>
  [
    base64url('{"alg":"HS256"}'),
    base64url(JSON.stringify({ sub: 1, email: `${role}@test.fr`, nom, role, exp: Math.floor(Date.now() / 1000) + 3600 })),
    'signature',
  ].join('.');

declare global {
  namespace Cypress {
    interface Chainable {
      /** Simule les réponses de l'API utilisées par toutes les pages (catalogue, catégories, fiche) */
      simulerApi(): Chainable<void>;
      /** Ouvre une page en étant déjà connecté avec ce rôle (sans passer par le formulaire) */
      visiterEn(role: Role, url: string): Chainable<Cypress.AUTWindow>;
    }
  }
}

Cypress.Commands.add('simulerApi', () => {
  cy.intercept({ method: 'GET', pathname: '/api/categories' }, { fixture: 'categories.json' }).as('categories');
  cy.intercept({ method: 'GET', pathname: '/api/vetements' }, { fixture: 'vetements.json' }).as('vetements');
  cy.intercept('GET', /\/api\/vetements\/\d+$/, { fixture: 'vetement.json' }).as('vetement');
  cy.intercept('GET', '**/images/*', { fixture: 'image.png' });
});

Cypress.Commands.add('visiterEn', (role: Role, url: string) =>
  cy.visit(url, {
    onBeforeLoad(fenetre) {
      fenetre.localStorage.setItem('token', fauxJeton(role));
    },
  })
);

export {};
