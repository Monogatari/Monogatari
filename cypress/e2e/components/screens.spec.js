context('Screens', () => {
  beforeEach(() => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
  });

  it('Stays on the current screen when the one asked for isn\'t in the page', () => {
    cy.get('@monogatari').then((monogatari) => {
      monogatari.translation('English', { About: 'About' });

      monogatari.component('main-menu').addButton({
        string: 'About',
        data: { action: 'open-screen', open: 'about' },
      });
    });

    cy.get('main-menu [data-open="about"]').click();

    cy.get('.fancy-error h2').should('contain', 'The screen "about" is not in the page');
    cy.get('[data-screen="main"]').should('have.class', 'active');
    cy.get('main-menu [data-action="start"]').should('be.visible');
  });

  it('Keeps the game going when a missing screen is asked for while playing', () => {
    cy.get('@monogatari').then((monogatari) => {
      monogatari.setting('TypeAnimation', false);
      monogatari.script({
        'Start': [
          'One',
          'Two',
          'end',
        ],
      });
    });

    cy.start();
    cy.get('text-box').contains('One');

    cy.get('@monogatari').invoke('showScreen', 'about');

    cy.get('.fancy-error h2').should('contain', 'The screen "about" is not in the page');
    cy.get('[data-screen="game"]').should('have.class', 'active');
  });

  it('Puts a screen\'s back button at the top right in a right-to-left page', () => {
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);

    cy.document().then((appDocument) => {
      appDocument.documentElement.setAttribute('dir', 'rtl');
    });

    cy.get('main-menu [data-open="settings"]').click();

    cy.get('[data-screen="settings"] [data-action="back"]').should(($button) => {
      const appWindow = $button[0].ownerDocument.defaultView;
      const rectangle = $button[0].getBoundingClientRect();

      expect(appWindow.innerWidth - rectangle.right).to.be.lessThan(40);
    });

    cy.get('[data-screen="settings"] [data-action="back"] .fa-arrow-left').should('have.css', 'scale', '-1 1');
  });
});
