const beforeInit = (callback) => ({
  onBeforeLoad(win) {
    win.document.addEventListener('DOMContentLoaded', () => callback(win));
  },
});

const openBeforeInit = (callback) => {
  cy.visit('./dist/index.html', beforeInit(callback));
  cy.window().its('Monogatari.default').as('monogatari');
  cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
};

context('Help Screen', () => {
  it('Lists only the keyboard shortcuts the engine has', () => {
    openBeforeInit((win) => {
      win.Monogatari.default.setting('Skip', 5);
    });

    cy.get('main-menu [data-open="help"]').click();
    cy.get('[data-screen="help"]').should('be.visible');

    cy.get('[data-screen="help"] [data-content="shortcut"]').then(($shortcuts) => {
      const keys = [...$shortcuts].map((shortcut) => shortcut.textContent.trim());

      expect(keys).to.not.include('A');
      expect(keys).to.include.members(['H', 'S', '⇧ S', '⇧ L', 'ESC', '⇧ Q']);
      expect(keys).to.have.length(7);
    });
  });

  it('Leaves out Skip when skipping is turned off', () => {
    // The starter game turns it off
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
    cy.get('@monogatari').invoke('setting', 'Skip').should('equal', 0);

    cy.get('main-menu [data-open="help"]').click();
    cy.get('[data-screen="help"]').should('be.visible');
    cy.get('[data-screen="help"] [data-string="SkipButton"]').should('not.exist');
    cy.get('[data-screen="help"] [data-string="SaveButton"]').should('have.length', 2);
  });

  it('Leaves out Back when going back is turned off', () => {
    openBeforeInit((win) => {
      win.Monogatari.default.setting('AllowRollback', false);
      win.Monogatari.default.setting('Skip', 5);
    });

    cy.get('main-menu [data-open="help"]').click();
    cy.get('[data-screen="help"]').should('be.visible');
    cy.get('[data-screen="help"] [data-string="BackButton"]').should('not.exist');
    cy.get('[data-screen="help"] [data-string="SkipButton"]').should('have.length', 2);
  });
});
