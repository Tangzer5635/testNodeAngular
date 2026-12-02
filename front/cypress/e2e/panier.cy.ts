import { fauxJeton } from '../support/commands';

// Panier : ajout depuis la fiche, limite de stock, quantités, commande
describe('Panier', () => {
  beforeEach(() => {
    cy.simulerApi();
  });

  it('ajouter depuis la fiche, sans dépasser le stock (2 en taille M)', () => {
    cy.visit('/vetements/1');
    cy.wait('@vetement');

    cy.contains('app-selecteur button', 'L').should('be.disabled'); // taille épuisée
    cy.contains('button', 'Ajouter au panier').should('be.disabled'); // pas encore de taille

    cy.contains('app-selecteur button', 'M').click();
    cy.contains('button', 'Ajouter au panier').click();
    cy.contains('.pastille', '1');
    cy.contains('button', 'Ajouter au panier').click();
    cy.contains('.pastille', '2');

    cy.contains('button', 'Ajouter au panier').click();
    cy.contains('.erreur', 'tout le stock disponible');
    cy.contains('.pastille', '2');
  });

  describe('avec un article déjà dans le panier', () => {
    const panier = [
      { vetementId: 1, nom: 'T-shirt Nuage', image: 'photo-1.jpg', prix: 21.99, taille: 'M', quantite: 1, stockMax: 2 },
    ];

    // Ouvre /panier avec ce panier déjà enregistré (et connecté si un rôle est donné)
    const ouvrirPanier = (role?: 'client') =>
      cy.visit('/panier', {
        onBeforeLoad(fenetre) {
          fenetre.localStorage.setItem('panier', JSON.stringify(panier));
          if (role) {
            fenetre.localStorage.setItem('token', fauxJeton(role));
          }
        },
      });

    it('+ et − restent entre 1 et le stock', () => {
      ouvrirPanier();
      cy.get('app-selecteur-quantite').within(() => {
        cy.contains('button', '−').should('be.disabled');
        cy.contains('button', '+').click();
        cy.get('span').should('have.text', '2');
        cy.contains('button', '+').should('be.disabled');
      });
      cy.contains('.total', '43,98');
    });

    it('déconnecté : il faut se connecter pour commander', () => {
      ouvrirPanier();
      cy.contains('Connecte-toi pour passer commande');
    });

    it('commander envoie les lignes à l’API puis ouvre « Mes commandes »', () => {
      cy.intercept('POST', '**/api/commandes', { statusCode: 201, body: { id: 1 } }).as('commande');
      cy.intercept({ method: 'GET', pathname: '/api/commandes/miennes' }, { body: [] });
      ouvrirPanier('client');

      cy.get('.recap input').type('12 rue des Lilas');
      cy.contains('button', 'Commander').click();

      cy.wait('@commande').its('request.body').should('deep.equal', {
        adresse: '12 rue des Lilas',
        lignes: [{ vetementId: 1, taille: 'M', quantite: 1 }],
      });
      cy.location('pathname').should('eq', '/mes-commandes');
      cy.get('.pastille').should('not.exist'); // panier vidé
    });

    it('jeton tué par le back (401) : déconnecté et renvoyé vers la connexion', () => {
      cy.intercept('POST', '**/api/commandes', { statusCode: 401, body: { message: 'Session expirée, reconnecte-toi' } });
      ouvrirPanier('client');

      cy.get('.recap input').type('12 rue des Lilas');
      cy.contains('button', 'Commander').click();

      cy.location('pathname').should('eq', '/connexion');
      cy.window().its('localStorage.token').should('be.undefined');
    });

    it('stock épuisé entre-temps (409) : le message du back s’affiche', () => {
      cy.intercept('POST', '**/api/commandes', {
        statusCode: 409,
        body: { message: 'Plus assez de stock pour « T-shirt Nuage » en taille M' },
      });
      ouvrirPanier('client');

      cy.get('.recap input').type('12 rue des Lilas');
      cy.contains('button', 'Commander').click();
      cy.contains('.erreur', 'Plus assez de stock');
      cy.location('pathname').should('eq', '/panier');
    });
  });
});
