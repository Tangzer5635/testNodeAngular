// Catalogue : affichage, recherche, catégories, pagination
describe('Catalogue', () => {
  beforeEach(() => {
    cy.simulerApi();
    cy.visit('/');
    cy.wait('@vetements');
  });

  it('affiche les vêtements renvoyés par l’API', () => {
    cy.get('app-carte-vetement').should('have.length', 3);
    cy.contains('app-carte-vetement', 'T-shirt Nuage').should('contain', '21,99');
    cy.contains('30 pièces');
  });

  it('la recherche envoie le texte à l’API et revient à la première page', () => {
    cy.get('app-barre-recherche input').type('jean');
    cy.wait('@vetements').its('request.query').should('include', { recherche: 'jean', offset: '0' });
  });

  it('cliquer sur une catégorie filtre le catalogue', () => {
    cy.contains('app-selecteur button', 'pantalons').click();
    cy.wait('@vetements').its('request.query.categorie').should('eq', 'pantalons');
    cy.contains('app-selecteur button', 'pantalons').should('have.class', 'active');
  });

  it('le tri est envoyé à l’API', () => {
    cy.get('select').select('Prix croissant');
    cy.wait('@vetements').its('request.query.tri').should('eq', 'prix-asc');
  });

  describe('Pagination', () => {
    it('Dernier va à la dernière page (30 vêtements, 12 par page = 3 pages)', () => {
      cy.contains('app-pagination button', 'Dernier »').click();
      cy.wait('@vetements').its('request.query.offset').should('eq', '24');
      cy.get('app-pagination button.active').should('have.text', '3');
    });

    it('Premier et ‹ sont désactivés sur la première page', () => {
      cy.contains('app-pagination button', '« Premier').should('be.disabled');
      cy.contains('app-pagination button', '‹').should('be.disabled');
    });

    it('le champ « Page » permet d’aller directement à une page', () => {
      cy.get('app-pagination input').clear().type('2{enter}');
      cy.wait('@vetements').its('request.query.offset').should('eq', '12');
    });

    it('un numéro trop grand ramène à la dernière page', () => {
      cy.get('app-pagination input').clear().type('99{enter}');
      cy.wait('@vetements').its('request.query.offset').should('eq', '24');
      cy.get('app-pagination input').should('have.value', '3');
    });
  });

  it('cliquer sur une carte ouvre la fiche', () => {
    cy.contains('app-carte-vetement', 'T-shirt Nuage').click();
    cy.wait('@vetement');
    cy.location('pathname').should('eq', '/vetements/1');
    cy.contains('h1', 'T-shirt Nuage');
  });
});
