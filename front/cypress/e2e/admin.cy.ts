// Page admin : comptes et rôles
describe('Admin — utilisateurs', () => {
  beforeEach(() => {
    cy.simulerApi();
    cy.intercept({ method: 'GET', pathname: '/api/utilisateurs' }, { fixture: 'utilisateurs.json' }).as('utilisateurs');
    cy.visiterEn('admin', '/admin');
    cy.wait('@utilisateurs');
  });

  const ligne = (id: number) => cy.get(`[data-cy=compte-${id}]`);

  it('liste les comptes avec leur rôle', () => {
    cy.get('table tbody tr').should('have.length', 3);
    ligne(5).find('select').should('have.value', 'client');
    ligne(6).find('select').should('have.value', 'gestionnaire');
  });

  it('on ne peut ni changer son propre rôle ni se supprimer', () => {
    ligne(1).should('contain', '(toi)');
    ligne(1).find('select').should('be.disabled');
    ligne(1).contains('button', 'Supprimer').should('be.disabled');
  });

  it('la recherche est envoyée à l’API', () => {
    cy.get('app-barre-recherche input').type('lea');
    cy.wait('@utilisateurs').its('request.query.recherche').should('eq', 'lea');
  });

  it('changer un rôle (confirmé) envoie la requête et affiche un message', () => {
    cy.intercept('PATCH', '**/api/utilisateurs/5/role', { body: { id: 5, nom: 'Léa', email: 'lea@test.fr', role: 'vip' } }).as('role');
    cy.on('window:confirm', () => true);

    ligne(5).find('select').select('VIP');
    cy.wait('@role').its('request.body').should('deep.equal', { role: 'vip' });
    cy.contains('[data-cy=message]', 'Léa est maintenant VIP');
  });

  it('changer un rôle puis annuler : aucune requête, l’ancien rôle revient', () => {
    cy.intercept('PATCH', '**/api/utilisateurs/*/role', cy.spy().as('patch'));
    cy.on('window:confirm', () => false);

    ligne(5).find('select').select('Admin');
    ligne(5).find('select').should('have.value', 'client');
    cy.get('@patch').should('not.have.been.called');
  });

  it('créer un compte gestionnaire', () => {
    cy.intercept('POST', '**/api/utilisateurs', {
      statusCode: 201,
      body: { id: 9, nom: 'Nina', email: 'nina@test.fr', role: 'gestionnaire' },
    }).as('creation');

    cy.get('[data-cy=ouvrir-formulaire]').click();
    cy.get('[data-cy=formulaire-compte]').within(() => {
      cy.get('input[formControlName=nom]').type('Nina');
      cy.get('input[formControlName=email]').type('nina@test.fr');
      cy.get('input[formControlName=motDePasse]').type('12345678');
      cy.get('select').select('Gestionnaire');
      cy.contains('button', 'Créer le compte').click();
    });

    cy.wait('@creation').its('request.body').should('deep.equal', {
      nom: 'Nina',
      email: 'nina@test.fr',
      motDePasse: '12345678',
      role: 'gestionnaire',
    });
    cy.contains('[data-cy=message]', 'nina@test.fr');
    cy.get('[data-cy=formulaire-compte]').should('not.exist');
  });

  it('email déjà pris : le message du back s’affiche', () => {
    cy.intercept('POST', '**/api/utilisateurs', { statusCode: 409, body: { message: 'Un compte existe déjà avec cet email' } });

    cy.get('[data-cy=ouvrir-formulaire]').click();
    cy.get('input[formControlName=nom]').type('Léa');
    cy.get('input[formControlName=email]').type('lea@test.fr');
    cy.get('input[formControlName=motDePasse]').type('12345678');
    cy.contains('button', 'Créer le compte').click();
    cy.contains('[data-cy=erreur]', 'Un compte existe déjà');
  });

  it('supprimer un compte', () => {
    cy.intercept('DELETE', '**/api/utilisateurs/6', { statusCode: 204 }).as('suppression');
    cy.on('window:confirm', () => true);

    ligne(6).contains('button', 'Supprimer').click();
    cy.wait('@suppression');
    cy.contains('[data-cy=message]', 'Gaspard supprimé');
  });
});
