context('End', () => {
  beforeEach(() => {
    cy.open();
    cy.clearStorage();
  });

  it('Resets the storage to what the game declared', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        function() {
          this.storage({ secret: 'found', player: { name: 'Zed', nickname: 'Z' } });
          return true;
        },
        'Hello',
        'end',
      ],
    });

    cy.start();
    cy.get('text-box').contains('Hello');
    cy.wrap(this.monogatari).invoke('storage').should('deep.equal', { secret: 'found', player: { name: 'Zed', nickname: 'Z' } });

    cy.proceed();
    cy.get('[data-component="main-menu"]').should('be.visible');
    cy.wrap(this.monogatari).invoke('storage').should('deep.equal', { player: { name: '' } });
  });
});
