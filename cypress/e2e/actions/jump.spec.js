context('Jump', () => {
  beforeEach(() => {
    cy.open();
    cy.get('@monogatari').invoke('global', '_didInit').should('equal', true);
  });

  it('Jumps to another label', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'jump Other',
        'Never shown',
        'end',
      ],
      'Other': [
        'Two',
        'end',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Two');
    cy.wrap(this.monogatari).invoke('state', 'label').should('equal', 'Other');
    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'label').should('equal', 'Start');
  });

  it('Shows an error for a jump to an empty label, and the player can go back', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'jump Empty',
        'end',
      ],
      'Empty': [],
    });

    cy.window().then((win) => {
      win.unhandledRejections = [];

      win.addEventListener('unhandledrejection', (event) => {
        win.unhandledRejections.push(String(event.reason));
      });
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error').contains('The label "Empty" ran out of statements');
    cy.get('.fancy-error button').contains('Ok').click();
    cy.window().its('unhandledRejections').should('be.empty');
    cy.wrap(this.monogatari).invoke('global', '_engine_block').should('equal', false);

    cy.rollback();
    cy.get('text-box').contains('One');
    cy.wrap(this.monogatari).invoke('state', 'label').should('equal', 'Start');
  });

  it('Stops an endless loop of jumps with an error, and the page keeps working', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'jump Ping',
        'end',
      ],
      'Ping': [
        'jump Pong',
      ],
      'Pong': [
        'jump Ping',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('.fancy-error', { timeout: 20000 }).contains('The game jumped 1000 times without stopping');
    cy.get('.fancy-error button').contains('Ok').click();
    cy.get('.fancy-error').should('not.exist');
    cy.wrap(this.monogatari).invoke('global', '_engine_block').should('equal', false);
  });

  it('Allows many jumps when the player is asked something between them', function() {
    this.monogatari.setting('TypeAnimation', false);
    this.monogatari.script({
      'Start': [
        'One',
        'jump Loop',
      ],
      'Loop': [
        'Again',
        'jump Loop',
      ],
    });

    cy.start();
    cy.proceed();
    cy.get('text-box').contains('Again');

    for (let index = 0; index < 5; index++) {
      cy.proceed();
      cy.get('text-box').contains('Again');
    }

    cy.get('.fancy-error').should('not.exist');
  });
});
