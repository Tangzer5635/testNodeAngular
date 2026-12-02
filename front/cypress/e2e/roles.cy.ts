// Ce que chaque rôle voit dans la navbar et les pages auxquelles il a droit
describe('Rôles', () => {
  beforeEach(() => {
    cy.simulerApi();
    cy.intercept({ method: 'GET', pathname: '/api/utilisateurs' }, { fixture: 'utilisateurs.json' });
  });

  const liens = {
    client: [],
    vip: ['VIP'],
    gestionnaire: ['Gestion'],
    admin: ['Admin'],
  } as const;
  const tousLesLiens = ['VIP', 'Gestion', 'Admin'];

  (Object.keys(liens) as (keyof typeof liens)[]).forEach((role) => {
    it(`navbar d’un ${role}`, () => {
      cy.visiterEn(role, '/');
      tousLesLiens.forEach((lien) => {
        const attendu = (liens[role] as readonly string[]).includes(lien);
        cy.get('.liens').contains('a', lien).should(attendu ? 'exist' : 'not.exist');
      });
    });
  });

  it('un visiteur ne voit que Connexion', () => {
    cy.visit('/');
    cy.contains('.liens button', 'Connexion');
    cy.contains('.liens a', 'Mes commandes').should('not.exist');
  });

  const interdits = [
    { role: 'client', url: '/gestion' },
    { role: 'vip', url: '/admin' },
    { role: 'admin', url: '/gestion' },
    { role: 'gestionnaire', url: '/vip' },
  ] as const;

  interdits.forEach(({ role, url }) => {
    it(`un ${role} qui tape ${url} est renvoyé au catalogue`, () => {
      cy.visiterEn(role, url);
      cy.location('pathname').should('eq', '/');
    });
  });

  it('un visiteur qui tape /mes-commandes est renvoyé vers la connexion', () => {
    cy.visit('/mes-commandes');
    cy.location('pathname').should('eq', '/connexion');
  });

  it('la page VIP affiche la collection VIP', () => {
    cy.intercept({ method: 'GET', pathname: '/api/vetements', query: { categorie: 'vip' } }, { fixture: 'vetements-vip.json' }).as('vip');
    cy.visiterEn('vip', '/vip');
    cy.wait('@vip');
    cy.contains('h1', 'Collection VIP');
    cy.get('[data-cy=grille-vip] app-carte-vetement').should('have.length', 2);
    cy.contains('app-carte-vetement', 'Manteau Diplomate');
  });

  it('le gestionnaire arrive sur la liste des vêtements', () => {
    cy.visiterEn('gestionnaire', '/gestion');
    cy.location('pathname').should('eq', '/gestion/vetements');
    cy.get('table tbody tr').should('have.length', 3);
  });
});
