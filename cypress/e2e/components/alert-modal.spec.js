// Alerts: the messages a game, or the engine, shows with monogatari.alert ().

const beforeInit = (callback) => ({
  onBeforeLoad(win) {
    win.document.addEventListener('DOMContentLoaded', () => callback(win));
  },
});

const alertWithButton = (id, message) => {
  return [id, {
    message,
    actions: [
      {
        label: 'OK',
        listener: 'dismiss-alert',
      },
    ],
  }];
};

context('Alert Modal', () => {
  it('Shows an alert asked for before the game started, once it starts', () => {
    cy.visit('./dist/index.html', beforeInit((win) => {
      // js/main.js hasn't called monogatari.init () yet
      win.Monogatari.default.alert(...alertWithButton('early', 'Asked for before the game started.'));
    }));

    cy.window().its('Monogatari.default').as('monogatari');
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
    cy.get('alert-modal[data-alert-id="early"]').should('be.visible').and('contain', 'Asked for before the game started.');
  });

  context('With the game started', () => {
    beforeEach(() => {
      cy.open();
      cy.get('[data-screen="main"]').should('be.visible');
    });

    it('Closes only the alert whose button was pressed', function() {
      this.monogatari.alert(...alertWithButton('first', 'The first alert.'));
      this.monogatari.alert(...alertWithButton('second', 'The second alert.'));

      cy.get('alert-modal').should('have.length', 2);
      cy.get('alert-modal[data-alert-id="first"] button[data-action="dismiss-alert"]').click();

      cy.get('alert-modal[data-alert-id="first"]').should('not.exist');
      cy.get('alert-modal[data-alert-id="second"]').should('be.visible');
    });

    it('Closes every alert when dismissAlert() is called without an id', function() {
      this.monogatari.alert(...alertWithButton('first', 'The first alert.'));
      this.monogatari.alert(...alertWithButton('second', 'The second alert.'));

      cy.get('alert-modal').should('have.length', 2);
      cy.wrap(this.monogatari).invoke('dismissAlert');
      cy.get('alert-modal').should('not.exist');
    });
  });
});
