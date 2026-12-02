import { fauxJeton } from '../support/commands';

// Connexion et redirection selon le rôle
describe('Connexion', () => {
  beforeEach(() => {
    cy.simulerApi();
    cy.intercept({ method: 'GET', pathname: '/api/utilisateurs' }, { fixture: 'utilisateurs.json' });
    cy.visit('/connexion');
  });

  const seConnecter = () => {
    cy.get('input[type=email]').type('compte@test.fr');
    cy.get('input[type=password]').type('motdepasse');
    cy.contains('button', 'Se connecter').click();
  };

  it('le bouton est désactivé tant que le formulaire est incomplet', () => {
    cy.contains('button', 'Se connecter').should('be.disabled');
  });

  it('mauvais mot de passe : message d’erreur, on reste sur la page', () => {
    cy.intercept('POST', '**/api/auth/login', { statusCode: 401, body: { message: 'Email ou mot de passe incorrect' } });
    seConnecter();
    cy.contains('.erreur', 'Email ou mot de passe incorrect');
    cy.location('pathname').should('eq', '/connexion');
  });

  const redirections = [
    { role: 'client', page: '/' },
    { role: 'vip', page: '/vip' },
    { role: 'gestionnaire', page: '/gestion/vetements' },
    { role: 'admin', page: '/admin' },
  ] as const;

  redirections.forEach(({ role, page }) => {
    it(`un ${role} arrive sur ${page}`, () => {
      cy.intercept('POST', '**/api/auth/login', { body: { token: fauxJeton(role) } }).as('login');
      seConnecter();
      cy.wait('@login').its('request.body').should('deep.equal', { email: 'compte@test.fr', motDePasse: 'motdepasse' });
      cy.location('pathname').should('eq', page);
    });
  });

  it('Déconnexion efface le jeton', () => {
    cy.intercept('POST', '**/api/auth/logout', { statusCode: 204 });
    cy.visiterEn('client', '/');
    cy.contains('button', 'Déconnexion').click();
    cy.contains('button', 'Connexion');
    cy.window().its('localStorage.token').should('be.undefined');
  });
});
