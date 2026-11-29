// The Orientation setting: the message asking phone players to turn their
// device. The starter game's js/options.js sets 'Orientation': 'landscape'.

const ORIENTATION_WARNING = 'alert-modal[data-alert-id="orientation-warning"]';

const openOnPhone = () => {
  cy.visit('./dist/index.html', {
    onBeforeLoad(window) {
      // Artemis' Platform.mobile() trusts the browser's own answer first.
      Object.defineProperty(window.navigator, 'userAgentData', {
        configurable: true,
        get: () => ({ mobile: true, platform: 'Android', brands: [] }),
      });
    },
  });
  cy.window().its('Monogatari.default').as('monogatari');
};

context('Orientation', () => {
  it('Asks a phone player holding the device upright to turn it, with a button that closes the message', () => {
    cy.viewport(360, 640);
    openOnPhone();

    cy.get(ORIENTATION_WARNING).should('have.length', 1);
    cy.get(`${ORIENTATION_WARNING} button`).should('have.length', 1).click();
    cy.get(ORIENTATION_WARNING).should('not.exist');
    cy.get('[data-action="start"]').click();
    cy.get('[data-screen="game"]').should('be.visible');
  });

  it('Shows the message when the device is turned the wrong way and removes it when turned back', () => {
    cy.viewport(640, 360);
    openOnPhone();

    cy.get('[data-screen="main"]').should('be.visible');
    cy.get(ORIENTATION_WARNING).should('not.exist');
    cy.viewport(360, 640);
    cy.get(ORIENTATION_WARNING).should('have.length', 1);
    cy.viewport(640, 360);
    cy.get(ORIENTATION_WARNING).should('not.exist');
    cy.viewport(360, 640);
    cy.get(ORIENTATION_WARNING).should('have.length', 1);
  });

  it('Never shows the message on a computer', () => {
    cy.viewport(360, 640);
    cy.open();

    cy.get('[data-screen="main"]').should('be.visible');
    cy.get(ORIENTATION_WARNING).should('not.exist');
  });
});
