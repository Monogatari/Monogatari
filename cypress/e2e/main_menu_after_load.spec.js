describe('Main menu gets shown after the loading is over.', () => {
  before(() => {
    cy.visit('./dist/index.html');
  });

  it('Opens the game', () => {
    cy.wait(2500);
    cy.get('main-screen').should('be.visible');
  });
});
